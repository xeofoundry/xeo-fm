"""Open data for the Wuppertal showcase: fetches (once) and converts into the data block of wuppertal.js.

Sources (all NRW open geodata, licence dl-de/zero-2.0, https://www.govdata.de/dl-de/zero-2-0):
  ALKIS  buildings and parcels      WFS  https://www.wfs.nrw.de/geobasis/wfs_nw_alkis_vereinfacht
  LoD2   3D building models          https://www.opengeodata.nrw.de/produkte/geobasis/3dg/lod2_gml/
  DGM1   terrain, 1 m grid      WCS  https://www.wcs.nrw.de/geobasis/wcs_nw_dgm
Measured by eye on the orthophoto (DOP, WMS https://www.wms.nrw.de/geobasis/wms_nw_dop): roof light court, glass roof,
roof lights, stair head, exhaust, canopy, trees. Those values are written into wuppertal.js directly.

Local system of the model: origin = north street corner of Friedrich-Ebert-Straße 55 (ALKIS), x along the street
facade towards WSW, y from the street into the building (SSE), z = 0 at the ground floor (142.05 m NHN, DHHN2016).

Usage: python prepare-data.py [cache folder]    (Python 3.9+, standard library only; downloads about 110 MB, almost all of it the two LoD2 tiles)
Rewrites the block between the DATA markers at the end of wuppertal.js next to this script.
"""
import json, os, re, struct, sys, urllib.request, zlib
import xml.etree.ElementTree as ET
from math import atan2, cos, sin, hypot

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'data-cache')

# The model frame: ALKIS corners of the street facade of No. 55 (EPSG:25832) and the height of +-0.00.
NORTH_CORNER, WEST_CORNER, ZERO_NHN = (369980.10, 5679829.90), (369955.26, 5679812.90), 142.05
TH = atan2(NORTH_CORNER[1] - WEST_CORNER[1], NORTH_CORNER[0] - WEST_CORNER[0])
EX, EY = (-cos(TH), -sin(TH)), (sin(TH), -cos(TH))
WINDOW = (-50.0, -48.0, 90.0, 96.0)        # local x0, y0, x1, y1 of the surroundings
STEP = 2.0                                  # terrain grid
OWN = 'DENW29AL1000GCnV'                    # ALKIS / LoD2 id of No. 55 (modelled in detail, not taken from LoD2)
LOD2_TILES = ('LoD2_32_369_5679_1_NW.gml', 'LoD2_32_370_5679_1_NW.gml')   # the window crosses the 1 km tile edge at E 370000
BBOX = (369860, 5679680, 370090, 5679910)   # UTM box of the queries

URLS = {
    'alkis-buildings.xml': 'https://www.wfs.nrw.de/geobasis/wfs_nw_alkis_vereinfacht?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature'
                           '&TYPENAMES=ave:GebaeudeBauwerk&BBOX={},{},{},{},urn:ogc:def:crs:EPSG::25832&SRSNAME=urn:ogc:def:crs:EPSG::25832'.format(*BBOX),
    'alkis-parcels.xml': 'https://www.wfs.nrw.de/geobasis/wfs_nw_alkis_vereinfacht?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature'
                         '&TYPENAMES=ave:Flurstueck&BBOX={},{},{},{},urn:ogc:def:crs:EPSG::25832&SRSNAME=urn:ogc:def:crs:EPSG::25832'.format(*BBOX),
    'dgm1.tif': 'https://www.wcs.nrw.de/geobasis/wcs_nw_dgm?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=nw_dgm'
                '&FORMAT=image/tiff&SUBSET=x({},{})&SUBSET=y({},{})'.format(BBOX[0], BBOX[2], BBOX[1], BBOX[3]),
}
URLS.update({t: 'https://www.opengeodata.nrw.de/produkte/geobasis/3dg/lod2_gml/lod2_gml/' + t for t in LOD2_TILES})


def fetch(name):
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        os.makedirs(CACHE, exist_ok=True)
        print('fetching', URLS[name])
        req = urllib.request.Request(URLS[name], headers={'User-Agent': 'xeo-fm-showcase'})
        with urllib.request.urlopen(req, timeout=300) as r, open(path, 'wb') as f:
            f.write(r.read())
    return path


def local(e, n):
    dx, dy = e - NORTH_CORNER[0], n - NORTH_CORNER[1]
    return dx * EX[0] + dy * EX[1], dx * EY[0] + dy * EY[1]


def inside_window(p, margin=0.0):
    return WINDOW[0] - margin <= p[0] <= WINDOW[2] + margin and WINDOW[1] - margin <= p[1] <= WINDOW[3] + margin


# ------------------------------------------------------------------------------------------------ ALKIS
GML32 = '{http://www.opengis.net/gml/3.2}'


def alkis(path):
    """Features of an ALKIS-vereinfacht answer: attributes and outer rings (UTM)."""
    out = []
    for member in ET.parse(path).getroot():
        if not member.tag.endswith('member'):
            continue
        f = list(member)[0]
        attrs = {c.tag.split('}')[1]: (c.text or '').strip() for c in f if c.tag.split('}')[1] != 'geometrie'}
        rings = []
        for poly in f.iter(GML32 + 'Polygon'):
            ext = poly.find(GML32 + 'exterior')
            v = [float(x) for x in ext.iter(GML32 + 'posList').__next__().text.split()]
            rings.append([(v[i], v[i + 1]) for i in range(0, len(v), 2)])
        out.append({'attrs': attrs, 'rings': rings})
    return out


# ------------------------------------------------------------------------------------------------ LoD2
GML = '{http://www.opengis.net/gml}'
BLDG = '{http://www.opengis.net/citygml/building/1.0}'


def lod2_buildings(path):
    """LoD2 buildings near the window: id, roof type, wall and roof polygons (UTM + NHN)."""
    out = []
    for _, el in ET.iterparse(path, events=('end',)):
        if el.tag != BLDG + 'Building':
            continue
        parts = [el] + [p for cp in el.findall(BLDG + 'consistsOfBuildingPart') for p in cp]
        surfaces, roof_types = [], set()
        for p in parts:
            rt = p.find(BLDG + 'roofType')
            if rt is not None:
                roof_types.add(rt.text)
            for bb in p.findall(BLDG + 'boundedBy'):
                for s in bb:
                    kind = s.tag.split('}')[1]
                    for poly in s.iter(GML + 'Polygon'):
                        pl = poly.find(GML + 'exterior').iter(GML + 'posList').__next__()
                        v = [float(x) for x in pl.text.split()]
                        surfaces.append((kind, [(v[i], v[i + 1], v[i + 2]) for i in range(0, len(v), 3)]))
        pts = [local(q[0], q[1]) for _, r in surfaces for q in r]
        if pts and inside_window((sum(q[0] for q in pts) / len(pts), sum(q[1] for q in pts) / len(pts))):   # centre on the terrain
            out.append({'id': el.get(GML + 'id'), 'roofTypes': sorted(roof_types), 'surfaces': surfaces})
        el.clear()
    return out


def triangulate(ring):
    """Ear clipping of a planar 3D polygon (closing point dropped); returns index triples."""
    pts = ring[:-1] if ring[0] == ring[-1] else ring[:]
    n = len(pts)
    if n < 3:
        return []
    # Newell normal, then project onto the plane of its two smaller components.
    nx = sum((pts[i][1] - pts[(i + 1) % n][1]) * (pts[i][2] + pts[(i + 1) % n][2]) for i in range(n))
    ny = sum((pts[i][2] - pts[(i + 1) % n][2]) * (pts[i][0] + pts[(i + 1) % n][0]) for i in range(n))
    nz = sum((pts[i][0] - pts[(i + 1) % n][0]) * (pts[i][1] + pts[(i + 1) % n][1]) for i in range(n))
    drop = max(range(3), key=lambda k: abs((nx, ny, nz)[k]))
    a, b = [k for k in range(3) if k != drop]
    p2 = [(q[a], q[b]) for q in pts]
    sign = 1 if (nx, ny, nz)[drop] > 0 else -1
    if drop == 1:
        sign = -sign
    idx, tris = list(range(n)), []

    def cross(o, p, q):
        return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])

    guard = 0
    while len(idx) > 3 and guard < 10 * n:
        guard += 1
        for k in range(len(idx)):
            i0, i1, i2 = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            if sign * cross(p2[i0], p2[i1], p2[i2]) <= 1e-12:
                continue
            if any(sign * cross(p2[i0], p2[i1], p2[j]) >= 0 and sign * cross(p2[i1], p2[i2], p2[j]) >= 0 and sign * cross(p2[i2], p2[i0], p2[j]) >= 0
                   for j in idx if j not in (i0, i1, i2)):
                continue
            tris.append((i0, i1, i2))
            idx.pop(k)
            break
        else:
            break
    if len(idx) == 3:
        tris.append(tuple(idx))
    return tris


# ------------------------------------------------------------------------------------------------ DGM1 (GeoTIFF, float32, LZW)
def tiff_grid(path):
    b = open(path, 'rb').read()
    off = struct.unpack_from('<I', b, 4)[0]
    tags = {}
    sizes = {1: 1, 2: 1, 3: 2, 4: 4, 11: 4, 12: 8, 16: 8}
    fmt = {1: 'B', 2: 's', 3: 'H', 4: 'I', 11: 'f', 12: 'd', 16: 'Q'}
    for i in range(struct.unpack_from('<H', b, off)[0]):
        tag, typ, cnt, val = struct.unpack_from('<HHI4s', b, off + 2 + 12 * i)
        if typ not in sizes:
            continue
        size = sizes[typ] * cnt
        data = val if size <= 4 else b[struct.unpack('<I', val)[0]:struct.unpack('<I', val)[0] + size]
        tags[tag] = data[:cnt] if typ == 2 else struct.unpack('<%d%s' % (cnt, fmt[typ]), data[:size])
    w, h, comp = tags[256][0], tags[257][0], tags.get(259, (1,))[0]
    rows_per = tags.get(278, (h,))[0]
    vals = []
    for o, c in zip(tags[273], tags[279]):
        raw = b[o:o + c]
        raw = zlib.decompress(raw) if comp in (8, 32946) else lzw(raw) if comp == 5 else raw
        vals.extend(struct.unpack('<%df' % (len(raw) // 4), raw))
    sx, sy = tags[33550][0], tags[33550][1]
    tp = tags[33922]
    return {'x0': tp[3] - tp[0] * sx, 'y0': tp[4] + tp[1] * sy, 'dx': sx, 'dy': sy, 'w': w, 'h': h, 'z': vals[:w * h]}


def lzw(data):
    out, table, prev, pos, code_len = bytearray(), [bytes([i]) for i in range(256)] + [b'', b''], None, 0, 9
    bits, total = int.from_bytes(data, 'big'), len(data) * 8
    while pos + code_len <= total:
        code = (bits >> (total - pos - code_len)) & ((1 << code_len) - 1)
        pos += code_len
        if code == 256:
            table, code_len, prev = table[:258], 9, None
            continue
        if code == 257:
            break
        if prev is None:
            entry = table[code]
        elif code < len(table):
            entry = table[code]
            table.append(prev + entry[:1])
        else:
            entry = prev + prev[:1]
            table.append(entry)
        out += entry
        prev = entry
        if len(table) + 1 >= (1 << code_len) and code_len < 12:
            code_len += 1
    return bytes(out)


def height(g, e, n):
    c, r = (e - g['x0']) / g['dx'] - 0.5, (g['y0'] - n) / g['dy'] - 0.5
    i, j = int(r), int(c)
    fr, fc = r - i, c - j
    z = lambda a, b: g['z'][a * g['w'] + b]
    return (z(i, j) * (1 - fc) + z(i, j + 1) * fc) * (1 - fr) + (z(i + 1, j) * (1 - fc) + z(i + 1, j + 1) * fc) * fr


# ------------------------------------------------------------------------------------------------ main
def cm(v):
    return int(round(v * 100))


def main():
    buildings = alkis(fetch('alkis-buildings.xml'))
    parcels = alkis(fetch('alkis-parcels.xml'))
    names = {f['attrs'].get('oid'): f['attrs'] for f in buildings}
    lod2 = [b for t in LOD2_TILES for b in lod2_buildings(fetch(t))]
    dgm = tiff_grid(fetch('dgm1.tif'))

    neighbours = []
    for b in lod2:
        if b['id'] == OWN:
            continue
        mesh = {'WallSurface': ([], []), 'RoofSurface': ([], [])}
        for kind, ring in b['surfaces']:
            if kind not in mesh:
                continue          # ground surfaces lie on the terrain
            pos, idx = mesh[kind]
            base = len(pos) // 3
            for e, n, z in ring[:-1] if ring[0] == ring[-1] else ring:
                x, y = local(e, n)
                pos.extend((cm(x), cm(y), cm(z - ZERO_NHN)))
            idx.extend(base + i for t in triangulate(ring) for i in t)
        a = names.get(b['id'], {})
        flat = all(rt == '1000' for rt in b['roofTypes'])
        neighbours.append({'name': a.get('lagebeztxt') or a.get('funktion') or b['id'], 'use': a.get('funktion', ''), 'id': b['id'],
                           'flat': flat, 'walls': list(mesh['WallSurface']), 'roofs': list(mesh['RoofSurface'])})

    nx, ny = int((WINDOW[2] - WINDOW[0]) / STEP) + 1, int((WINDOW[3] - WINDOW[1]) / STEP) + 1
    terrain = []
    for j in range(ny):
        for i in range(nx):
            x, y = WINDOW[0] + i * STEP, WINDOW[1] + j * STEP
            e = NORTH_CORNER[0] + x * EX[0] + y * EY[0]
            n = NORTH_CORNER[1] + x * EX[1] + y * EY[1]
            terrain.append(cm(height(dgm, e, n) - ZERO_NHN))

    def ring_local(r):
        return [[round(v, 2) for v in local(e, n)] for e, n in r[:-1]]

    streets, plots = [], []
    for f in parcels:
        a, r = f['attrs'], f['rings'][0]
        loc = ring_local(r)
        if not any(inside_window(p, 20) for p in loc):
            continue
        name = 'Gemarkung %s, Flur %s, Flurstück %s' % (a.get('gemarkung'), a.get('flur'), a.get('flstnrzae'))
        if 'Straßenverkehr' in a.get('tntxt', ''):
            streets.append({'name': name, 'ring': loc})
        if a.get('lagebeztxt', '').startswith('Friedrich-Ebert-Straße 55'):
            plots.append({'name': name, 'area': float(a.get('flaeche', 0)), 'use': a.get('tntxt', '').split(';')[0], 'ring': loc})

    data = {'source': 'ALKIS, LoD2 and DGM1 NRW (dl-de/zero-2.0), fetched by prepare-data.py',
            'terrain': {'x0': WINDOW[0], 'y0': WINDOW[1], 'step': STEP, 'nx': nx, 'ny': ny, 'cm': terrain},
            'streets': streets, 'plots': plots, 'neighbours': neighbours}
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    text = re.sub(r'\},\{"name"', '},\n{"name"', text)
    script = os.path.join(HERE, 'wuppertal.js')
    src = open(script, encoding='utf-8').read()
    begin, end = '// ---- DATA BEGIN (prepare-data.py) ----\n', '// ---- DATA END ----\n'
    block = begin + 'function siteData() {\n  return ' + text + ';\n}\n' + end
    if begin in src:
        src = src[:src.index(begin)] + block + src[src.index(end) + len(end):]
    else:
        src = src.rstrip('\n') + '\n\n' + block
    open(script, 'w', encoding='utf-8', newline='\n').write(src)
    print('neighbours %d, terrain %dx%d, streets %d, plots %d, data %.0f KB' % (len(neighbours), nx, ny, len(streets), len(plots), len(text) / 1024))


main()
