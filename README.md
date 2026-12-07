# xeo-fm

Room book, DIN 277 areas and CAFM-Connect from BIM models, in the browser.

**[Open the app](https://xeofoundry.github.io/xeo-fm/app/)** · [Site](https://xeofoundry.github.io/xeo-fm/) ·
[Sample: Duplex](https://xeofoundry.github.io/xeo-fm/app/?load=https%3A%2F%2Fxeofoundry.github.io%2FxeoIFC%2FDuplex.ifc) ·
[Sample: CAFM-Connect Berlin, 682 rooms](https://xeofoundry.github.io/xeo-fm/app/?load=https%3A%2F%2Fraw.githubusercontent.com%2FCAFM-Connect%2FCAFM-Connect%2Fmaster%2FSamples%2FStreet%25201%252C%252010589%2520Berlin.ifcxml)

![xeo-fm with the Duplex model: rooms coloured by DIN 277 use group, area summary and room book](assets/img/app-duplex-en.jpg)

xeo-fm opens IFC and CAFM-Connect files, shows the rooms in 3D, assigns them the DIN 277 use types, sums up the areas
and writes CAFM-Connect 3.0 for the import into a CAFM system. It runs as WebAssembly in the browser: the file is not
uploaded, there is no account and nothing to install.

*Deutsch:* xeo-fm öffnet IFC- und CAFM-Connect-Dateien, zeigt die Räume in 3D, ordnet sie den Nutzungsarten nach
DIN 277 zu, bilanziert die Flächen und schreibt CAFM-Connect 3.0. Im Browser, ohne Upload, kostenlos.

## What it does

- **Opens** IFC2x3, IFC4 and IFC4.3 (`.ifc`, `.ifczip`) and CAFM-Connect / ifcXML (`.ifcxml`).
- **Rooms in 3D**, coloured by DIN 277 use group (NUF 1-7, TF 8, VF 9); rooms without a use type in magenta. The
  building transparent, visible or hidden; one storey at a time.
- **Room book**: storey, number, name, use type, net floor area and height of every room; filter, sort, CSV.
- **DIN 277 use types** from the model's classification or properties, else suggested from the room name (marked). Each
  can be set by hand, also for all rooms of the same name.
- **Area summary** per use group; areas the model lacks are measured on the room body (marked).
- **CAFM-Connect 3.0 export** (ifcXML): site, buildings, storeys, rooms with bodies, quantities and use types, with the
  assignments set by hand.

3D needs WebGPU (Chrome or Edge 113 or newer); the room book and the export work without it.

## Embed it

```html
<iframe src="https://xeofoundry.github.io/xeo-fm/app/?load=URL&lang=de&embed=1" width="100%" height="700"></iframe>
```

| Parameter | Meaning |
| --- | --- |
| `load` | URL of a file to open (its server has to allow CORS) |
| `lang` | `de` or `en` (default: the browser's language) |
| `embed=1` | compact header, no link to the site |

## Run it yourself

The app is plain HTML, JavaScript modules and CSS: no build step. Serve the repository folder with any static web
server (modules and WebAssembly do not load from `file://`), for example:

```
python -m http.server 8000
```

and open http://localhost:8000/app/.

| Path | Content |
| --- | --- |
| `index.html`, `assets/` | the site |
| `app/main.js` | page: 3D view, room book, room panel, exports |
| `app/engine-worker.js` | worker: loads the model for the 3D view, element properties |
| `app/rooms-worker.js` | worker: the CAFM-Connect export; its report is the room book |
| `app/din277.js`, `app/i18n.js` | DIN 277 groups and types; German and English texts |
| `app/pkg/` | the xeoIFC WebAssembly library (binary) |

Type check: `npm run check` (TypeScript over the JSDoc types). New library build:
`node scripts/update-library.mjs <folder of the build>`.

## Licence

- The app and the site are under the [MIT licence](LICENSE).
- The xeoIFC WebAssembly library in `app/pkg/` is under the xeoIFC Testing License with an additional permission for
  xeo-fm: free use, also in production, in xeo-fm as published and in unmodified copies of this repository
  ([LICENSE-xeoifc.txt](LICENSE-xeoifc.txt)). A modified xeo-fm in production, or the library in other software, needs
  a licence from XeoFoundry SA: contact@xeofoundry.com.
- Third-party software in the library: [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).

xeo-fm is offered by XeoFoundry SA. It is not a product of CAFM RING e.V. and is neither checked nor certified by it.
CAFM-Connect is a standard of CAFM RING e.V.; DIN 277 is a standard of DIN. The sample links load the files from their
publishers; this repository does not contain them.
