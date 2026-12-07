/* tslint:disable */
/* eslint-disable */

/**
 * Shared GPU visibility result. Removed geometry stays on the GPU; only target models' kept triangles are read.
 */
export class GpuOuterShape {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    metadata(): any;
    /**
     * Thirteen floats per triangle: nine coordinates, then sRGB RGBA. At most 64k triangles per call.
     */
    read(input: number, start: number): Promise<any>;
    show_removed(viewer: Viewer): void;
    /**
     * Original input element indices of one model only; other models keep their normal appearance.
     */
    show_removed_elements(viewer: Viewer, elements: Uint32Array): void;
}

export class Viewer {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Append drafting lines of the last uploaded scene to `layer` (xyz xyz pairs, scene-rebased):
     * 0 axis, 1 footprint, 2 plan, 3 annotation, 4 grid.
     * `owners` = entity id owning each pair. Lines follow `set_element_offsets` of their owner; owners without
     * a mesh (annotations, grids) get a viewer handle here, returned as `[entity id, handle, ...]` pairs.
     */
    add_line_layer(layer: number, data: Float32Array, owners: Uint32Array): Uint32Array;
    /**
     * Add the elements of a pack to the model of `anchor` as elements of their own (elements created in the document
     * after the load): picked, hovered and selected like the loaded ones, and unloaded with the model. The pack is
     * centred like the model, without a placement. Returns their handles, in pack order. Throws before any change.
     */
    add_model_elements(data: Uint8Array, anchor: number): Uint32Array;
    /**
     * Add another packed scene to the current render view.
     */
    add_packed_scene(data: Uint8Array): Uint32Array;
    add_packed_scene_transformed(data: Uint8Array, placement: Float64Array): Uint32Array;
    /**
     * Append one chunk of point-cloud records to the last uploaded scene: 16 bytes per point,
     * f32 xyz relative to that scene's pack center + sRGB rgba8. Points are not pickable.
     */
    add_points(data: Uint8Array): void;
    add_section_curve(key: number, data: Float64Array, placement: Float64Array, visible: boolean): number;
    /**
     * Refresh the orbit/zoom anchor from the surface under `(x, y)`
     * (physical px). A miss keeps the last anchor.
     */
    anchor(x: number, y: number): void;
    /**
     * Refresh the orbit/zoom anchor only while orbit still falls back to
     * the fitted AABB center.
     */
    anchor_if_bbox_center(x: number, y: number): void;
    /**
     * Refresh the orbit/zoom anchor with the mesh or terrain point under
     * `(x, y)` (physical px). Resolves to `true` when it set one.
     */
    anchor_pick(x: number, y: number): Promise<any>;
    /**
     * Snapshot by stable handles, so removing another model cannot restore state to the wrong scene.
     */
    appearance_state(): string;
    /**
     * The exact rebase centre `[x, y, z]` (f64): a point in the space of `camera_state` plus this is the point in the
     * viewer's world frame. Empty without a scene.
     */
    base_center(): Float64Array;
    /**
     * Announce a new model load: the next `set_packed_scene` frames the model, and the mid-load
     * snapshots keep re-framing until the user moves the camera (after that the view is theirs).
     */
    begin_load(): void;
    begin_view_direction_animation(x: number, y: number, z: number): boolean;
    /**
     * Current camera axes as JSON for DOM overlays such as the nav cube.
     */
    camera_axes(): string;
    /**
     * Orbit camera snapshot (9 floats, empty when no camera yet); see `Renderer::camera_state`.
     */
    camera_state(): Float32Array;
    /**
     * Whether `replace_model_elements` accepts these handles: all are known, all are of one model, and that model is not
     * the preview.
     */
    can_replace_model_elements(handles: Uint32Array): boolean;
    /**
     * User input or another load invalidates pending automatic camera adjustments.
     */
    cancel_load_framing(): void;
    cancel_view_animation(): void;
    clear_element_tints(): void;
    /**
     * Drop the hover highlight (pointer left the canvas, drag started).
     */
    clear_hover(): void;
    /**
     * `replace_model_elements` with an empty pack: the geometry of `handles` (all of one model) goes, every handle stays
     * valid. An outer shape Keep clears the elements its run never tested, whose bodies the IFC drops.
     */
    clear_model_elements(handles: Uint32Array): void;
    clear_preview_scene(): void;
    clear_scene(): void;
    clear_section_curves(): void;
    clear_selection(): void;
    clear_sharp_edges(): void;
    clear_terrain(): void;
    /**
     * Async constructor: adapter/device setup + surface configuration.
     */
    static create(canvas: HTMLCanvasElement): Promise<Viewer>;
    /**
     * Terrain-only hit for GIS identify; independent of IFC selection/occlusion. Physical viewport pixels.
     */
    cursor_terrain_point(x: number, y: number): string | undefined;
    /**
     * Return the world-space model/terrain hit point under `(x, y)`, if any.
     */
    cursor_world_point(x: number, y: number): Promise<any>;
    element_bounds(handles: Uint32Array): string;
    /**
     * Current rebased display matrices (column-major), null for handles without renderer slots.
     */
    element_display_transforms(handles: Uint32Array): string;
    /**
     * Preflight for tools that must report incomplete checks, rather than interpreting empty geometry as a pass.
     */
    element_geometry_status(handle: number): string;
    /**
     * `element_triangle_parts` of every instance of the element, hidden ones too, without display offsets or tilts;
     * mirrored instances come back re-wound. Resolves to `{ triangles, parts, tooLarge }`: `tooLarge` is true when the
     * element is over the readback cap (then it has no triangles). `normals` also returns transformed source normals.
     */
    element_source_triangle_parts(handle: number, normals: boolean): Promise<any>;
    /**
     * `element_triangles` plus one `[triangle count, r, g, b, a]` entry per instance (sRGB colour of the pack), in
     * triangle order: resolves to `{ triangles: Float32Array, parts: Float32Array }`.
     */
    element_triangle_parts(handle: number): Promise<any>;
    /**
     * Triangles of one element, nine floats each, in the space of `camera_state` (display offsets included). Read
     * back from the GPU on demand; empty for an unknown, hidden or very large element.
     */
    element_triangles(handle: number): Promise<any>;
    fit_axis_curve(): void;
    /**
     * Frame one or more viewer element handles. An empty list frames the whole model.
     */
    fit_elements(handles: Uint32Array): void;
    /**
     * Re-frame the model, keeping the current orientation.
     */
    fit_view(): void;
    /**
     * Focus the location under the cursor, on visible geometry. Background returns false.
     */
    focus_at(x: number, y: number): Promise<any>;
    /**
     * Render one frame if anything is dirty (damage-based — idle frames
     * cost nothing). Returns whether a frame was actually rendered.
     */
    frame(): boolean;
    /**
     * Source-geometry generation for the tree connector's on-demand bounds cache.
     */
    geometry_revision(): number;
    /**
     * The handles of `handles` that `set_visible` or `isolate` hid; unknown handles are left out.
     */
    hidden_handles(handles: Uint32Array): Uint32Array;
    /**
     * Hover-highlight the element under `(x, y)` (physical px): a slight
     * tint plus an edge overlay, cleared when the cursor leaves geometry.
     * Resolves to the hovered element's handle, or `undefined`. Unlike
     * `pick`, this never touches the orbit/pan anchors.
     */
    hover(x: number, y: number): Promise<any>;
    hover_section_curve(x: number, y: number): void;
    /**
     * One bounded automatic-framing step. False means sufficient coverage, no geometry, or stale readback.
     */
    improve_load_framing(local: boolean, threshold: number): Promise<any>;
    is_orthographic(): boolean;
    /**
     * Re-frame the model from the canonical isometric direction.
     */
    iso_view(): void;
    isolate(handles: Uint32Array): void;
    /**
     * Further models of a batch load: uploads keep the current camera (frame once, after the last one).
     */
    keep_camera(): void;
    orbit(dx: number, dy: number): void;
    /**
     * `transparent_opaque` false: instances with a transparent source colour are tested like the others, but hide nothing.
     * Omitted `keep_unresolved` defaults to false: remove undecided meshes; true explicitly opts into keeping them.
     * `on_progress(fraction, stage, done, total, pending)` returns false to cancel. Stage 0 = shape simplification,
     * 1 = views (`done` of `total`), 2 = close-up passes (`done` of at most `total`, `pending` elements undecided),
     * 3 = ray checks (`done` of `total`).
     */
    outer_shape_federation_gpu(handles: Uint32Array, quality: number, classes: Uint8Array, detail_size: number, placements: Float64Array, offsets: Uint32Array, targets: Uint32Array, keep_whole_meshes: boolean, transparent_opaque: boolean, on_progress: Function, view_directions?: number | null, resolution?: number | null, refine_passes?: number | null, keep_unresolved?: boolean | null): Promise<GpuOuterShape>;
    outer_shape_gpu(handles: Uint32Array, quality: number, classes: Uint8Array, detail_size: number, placement: Float64Array, keep_whole_meshes: boolean, on_progress: Function): Promise<GpuOuterShape>;
    /**
     * Source geometry handles, including passive merged buckets. No preview, terrain or guide geometry.
     */
    outer_shape_handles(): Uint32Array;
    pan(dx: number, dy: number): void;
    pan_end(): void;
    /**
     * Capture the rendered surface point under the cursor for exact pan
     * locking. Resolves to `true` when the gesture has a surface anchor.
     */
    pan_start(x: number, y: number): Promise<any>;
    /**
     * Pan to the current cursor position, using the active pan anchor when
     * one was captured; otherwise falls back to delta panning.
     */
    pan_to(x: number, y: number, dx: number, dy: number): void;
    /**
     * Pick the element at `(x, y)`: renders the on-demand id/depth pass,
     * anchors orbit to that rendered hit, and resolves to the element's
     * stable viewer handle, or `undefined` for background.
     */
    pick(x: number, y: number): Promise<any>;
    /**
     * Every element covering a pixel in the rect, as stable viewer handles,
     * including occluded elements. Hidden and section-clipped geometry is excluded.
     */
    pick_area(x: number, y: number, w: number, h: number): Promise<any>;
    /**
     * Element and surface point under `(x, y)` for measuring: `[handle, x, y, z]` in the space of `camera_state`,
     * or `undefined` for background. Unlike `pick`, it leaves the orbit anchor alone.
     */
    pick_hit(x: number, y: number): Promise<any>;
    pick_section_curve(x: number, y: number): Float64Array | undefined;
    /**
     * Replace the temporary append-mode loading preview without registering
     * selectable element handles.
     */
    preview_append_scene(data: Uint8Array): void;
    /**
     * Overlay the unchanged source edges on the outer-shape preview without altering the source buffers.
     */
    preview_model_sharp_edges(handles: Uint32Array): void;
    /**
     * Replace all outer-shape preview packs together. Parse the entire batch before replacing the displayed preview.
     */
    preview_outer_shape_scenes(packs: Array<any>): void;
    /**
     * Ray into the displayed scene (walk mode collision and gravity): resolves to `[distance, handle]` in metres, or
     * `undefined` when the ray hits nothing. `origin` is in the space of `camera_state`.
     */
    probe(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): Promise<any>;
    /**
     * Associate the last uploaded source with the host's stable source id, including empty IFC models.
     */
    register_model(source: number): void;
    /**
     * Request a canvas redraw even when only surrounding DOM changed.
     */
    repaint(): void;
    /**
     * Swap the geometry of one model in place: pack element i < `handles.len()` lands on the element of `handles[i]`,
     * the next `passive` pack elements on new passive elements (merged colour buckets: drawn and orbit anchors, never
     * picked, hovered or selected). The old geometry of `handles` and `cleared` goes; the other elements keep theirs.
     * The buckets hold the geometry of the handles of `cleared` that are not in `handles`: they show while any of these
     * shows (`set_visible`, `isolate`). Every handle stays valid. The pack is centred on `base_center`, without a
     * placement. `preserve_sharp_edges` keeps the original edge owners for a geometry-preserving merge-only.
     * Returns the handles of the passive elements. Throws before any change on bad input.
     */
    replace_model_elements(data: Uint8Array, handles: Uint32Array, cleared: Uint32Array, passive: number, preserve_sharp_edges: boolean): Uint32Array;
    /**
     * `width`/`height` are CSS pixels; physical size = CSS × dpr.
     */
    resize(width: number, height: number, dpr: number): void;
    restore_appearance_state(state: string): void;
    /**
     * Rebased and source-space bounds for the loaded render scene.
     */
    scene_bounds(): string;
    section_curve_sample(key: number, distance: number): Float64Array | undefined;
    /**
     * Select an element by viewer handle; `additive` (ctrl-click) toggles it
     * within the existing selection. Returns false for unknown ids.
     */
    select(handle: number, additive: boolean): boolean;
    /**
     * Replace the whole selection in one call (area selection): one
     * selection-buffer upload instead of one per element.
     */
    select_only(handles: Uint32Array): void;
    selected_handles(): Uint32Array;
    set_antialiasing(on: boolean): void;
    /**
     * Rail/Road axis segments in document metres and the model's upload placement; empty data clears it.
     */
    set_axis_curtain(data: Float64Array, placement: Float64Array): void;
    /**
     * Set the viewer background color. Components are sRGB in the 0..1 range.
     */
    set_background_color(r: number, g: number, b: number): void;
    /**
     * Apply a `camera_state` snapshot; `false` when rejected.
     */
    set_camera_state(state: Float32Array): boolean;
    /**
     * Section planes, `xyzw` each, in the space of `camera_state`: `dot(xyz, p) + w > 0` is cut away.
     * At most six are used; an empty array switches clipping off.
     */
    set_clip_planes(planes: Float32Array): void;
    set_curve_pick_mode(active: boolean, pixel_scale: number): void;
    /**
     * Replace the colour alpha of the elements (0..1; 1 draws them opaque), whatever their model colour has: a room
     * book colours its rooms the same way in every model. `set_space_transparency` sets it again for the spaces the
     * model draws opaque.
     */
    set_element_alpha(handles: Uint32Array, alpha: number): void;
    /**
     * Walk mode: fade elements - 0 = as they are, 1..9 = tenths of transparency.
     */
    set_element_fade(handles: Uint32Array, level: number): void;
    /**
     * Lab heat flow: colour elements by a heat level instead of their model colour - one level per handle, 0 = model
     * colour again, 1..254 = cold..hot gradient, 255 = neutral grey. Empty lists clear every level.
     */
    set_element_heat(handles: Uint32Array, levels: Uint8Array): void;
    /**
     * Shift elements to absolute display offsets: `offsets` holds one xyz triple per handle.
     * Handles without geometry are skipped together with their triple.
     */
    set_element_offsets(handles: Uint32Array, offsets: Float32Array): void;
    /**
     * `set_element_offsets` with a tilt (fall easter egg): `values` holds 8 floats per handle - offset xyz, pivot xyz
     * (unshifted, in the space of `element_bounds`), heading and angle in radians. The element turns by the angle about
     * the horizontal axis at the heading through the pivot, then takes the offset; angle 0 clears its tilt.
     */
    set_element_tilted_offsets(handles: Uint32Array, values: Float32Array): void;
    /**
     * World-space (metres, not rebased) bounds of each handle's element as they are displayed, JSON
     * `[[minx,miny,minz,maxx,maxy,maxz] | null, ...]` in handle order.
     * Tint elements with a palette colour (model compare, colour by property): 1 green, 2 red, 3 orange, 4 blue,
     * 5 purple, 6 faint grey ghost (for elements that are also set transparent), 7..15 more hues (see main.wgsl);
     * 0 removes it.
     */
    set_element_tint(handles: Uint32Array, tint: number): void;
    /**
     * Vertical field of view of the camera in degrees (45 by default).
     */
    set_field_of_view(degrees: number): void;
    set_georeference_check(data: Float64Array, placement: Float64Array, focus: boolean): void;
    set_line_layer_visible(layer: number, visible: boolean): void;
    /**
     * Hide or show the whole model of `handle` with its sharp edges and drafting lines. The visibility of its elements
     * stays as it is. False for an unknown handle.
     */
    set_model_hidden(handle: number, hidden: boolean): boolean;
    /**
     * Replace the sharp edges of the model of `handle`: xyz xyz pairs in the space of `camera_state`, `owners` the element
     * handle of each pair. Pairs of unknown handles or of other models are left out. False for an unknown `handle` or
     * when the lengths do not match.
     */
    set_model_sharp_edges(handle: number, data: Float32Array, owners: Uint32Array): boolean;
    /**
     * Parallel (orthographic) projection on or off. The view height in metres is `2 * distance * tan(22.5 deg)`,
     * `distance` being `camera_state()[3]`, so zooming and `set_camera_state` keep working.
     */
    set_orthographic(ortho: boolean): void;
    /**
     * Upload a packed scene produced by `worker_load` (transferred from the
     * worker). The buffer is parsed, uploaded to the GPU and dropped.
     */
    set_packed_scene(data: Uint8Array): Uint32Array;
    set_packed_scene_transformed(data: Uint8Array, placement: Float64Array): Uint32Array;
    /**
     * Walk mode: probe rays pass through these elements (doors, windows) - or stop at them again.
     */
    set_probe_passable(handles: Uint32Array, passable: boolean): void;
    /**
     * Upload optional sharp-edge overlay line positions, as xyz xyz pairs, with the element index of each pair.
     */
    set_sharp_edges(data: Float32Array, elements: Uint32Array): void;
    set_sharp_edges_visible(visible: boolean): void;
    /**
     * `set_sharp_edges` for the registered model `source` instead of the last uploaded one; it replaces the model's
     * lines. False for an unknown model.
     */
    set_source_sharp_edges(source: number, data: Float32Array, elements: Uint32Array): boolean;
    /**
     * Transparency (percent) for the `IfcSpace` elements the model draws opaque; 0 keeps the model's colours.
     */
    set_space_transparency(percent: number): void;
    /**
     * Upload non-pickable terrain guide lines, as xyz xyz pairs.
     */
    set_terrain_lines(data: Float32Array, r: number, g: number, b: number, a: number): void;
    /**
     * Upload non-selectable terrain triangles (xyz xyz xyz) with a map texture: `uvs` holds the texture uv per vertex,
     * `tiles` the texture tiles row by row (`columns` per row), an ImageBitmap or null for a tile that failed. Every
     * tile has the size of the first one (256 x 256 map tiles, a 256 x 1 colour ramp or a 1 x 1 colour).
     */
    set_terrain_map(data: Float32Array, uvs: Float32Array, tiles: Array<any>, columns: number): void;
    /**
     * Replace detail layer `level` (0 fine, 1 medium) of the loaded terrain map with `tiles` (as in `set_terrain_map`),
     * or remove it when there is no tile. `transform` maps a context uv to a uv of this layer (`uv * [0, 1] + [2, 3]`).
     */
    set_terrain_map_detail(level: number, tiles: Array<any>, columns: number, transform: Float32Array): void;
    /**
     * Map opacity of the terrain map (0..1); a loaded map changes at once, and the next map starts with it.
     */
    set_terrain_map_opacity(opacity: number): void;
    /**
     * Upload terrain triangles used only for camera anchors and coordinate readout.
     */
    set_terrain_pick_triangles(data: Float32Array): void;
    /**
     * Upload non-selectable terrain guide triangles, as xyz xyz xyz triplets.
     */
    set_terrain_triangles(data: Float32Array, r: number, g: number, b: number, a: number): void;
    /**
     * Hide/show terrain without freeing its geometry or textures. Hidden terrain is not picked.
     */
    set_terrain_visible(visible: boolean): void;
    set_transparent(handles: Uint32Array, transparent: boolean): void;
    /**
     * Set visibility for a list of viewer handles. Unknown/non-geometric ids
     * are deliberately harmless: tree nodes can contain both kinds.
     */
    set_visible(handles: Uint32Array, visible: boolean): void;
    show_all(): void;
    /**
     * Viewer handles of every loaded `IfcSpace` element.
     */
    space_handles(): Uint32Array;
    /**
     * Viewer statistics as a JSON string. `drawCalls`/`visibleTriangles`
     * are the last encoded frame (post frustum cull); `batches` is the
     * unculled total.
     */
    stats(): string;
    step_view_animation(amount: number): boolean;
    /**
     * Unload a registered IFC model, including its GPU geometry, drafting lines and element handles.
     */
    unload_model(source: number): boolean;
    /**
     * Preserve uploaded edges of unchanged elements and append edges for rewritten geometry.
     */
    update_model_sharp_edges(handle: number, data: Float32Array, owners: Uint32Array, preserved: Uint32Array, affected: Uint32Array): boolean;
    /**
     * Re-frame the model from an explicit model→eye direction.
     */
    view_direction(x: number, y: number, z: number): void;
    /**
     * Current view animation target axes as JSON, or the current camera axes
     * when no animation is running.
     */
    view_target_camera_axes(): string;
    /**
     * `delta` in wheel notches, positive = zoom out, toward `(x, y)`.
     */
    zoom(delta: number, x: number, y: number): void;
    /**
     * `zoom` whose step scale comes from the rendered surface under `(x, y)` (physical px), resolved by
     * the pick pass: only the element actually under the cursor sets the distance, not a nearer element
     * whose AABB the cursor ray happens to cross. Resolves to `true` once the camera has moved. Callers
     * should coalesce wheel events while a call is pending.
     */
    zoom_pick(delta: number, x: number, y: number): Promise<any>;
}

/**
 * Whether the I3S export can transform EPSG:`code` (projected, or compound over a projected CRS). Of the codes an
 * IfcProjectedCRS names, the export takes the first such one (`xeo_i3s_ifc::declared_crs`).
 */
export function i3s_crs_supported(code: number): boolean;

/**
 * Split load, in a worker of its own per piece: start on the bytes of the file from offset `start` on. `end`: where
 * the next piece begins, negative for the last piece. The pieces parse side by side, and `worker_load_piece` joins
 * them in the worker that loads the model. Plain STEP text only.
 */
export function ingest_piece_begin(start: number, end: number): void;

/**
 * Feed the next bytes of the file. `true`: the piece has its last record, stop reading.
 */
export function ingest_piece_chunk(chunk: Uint8Array): boolean;

/**
 * The finished piece as buffers a worker can transfer: the argument of `worker_load_piece`.
 */
export function ingest_piece_finish(): any;

/**
 * What the About panel shows for a licence key: `{"state":"licensed"|"evaluation"|"invalid"|"expired","expires":<unix>}`.
 * Loading and viewing never ask for a key; a save or export without a valid one carries the "Evaluation version" text
 * (`worker_set_licence_key`, `worker_export_run`, `worker_export_slpk`). `now_unix`: seconds, from the page's clock.
 */
export function licence_status(key: string, now_unix: number): string;

export function start(): void;

/**
 * Library and wire version, the same shape the C API's `xeoifc_version` returns:
 * `{"apiVersion":..,"engine":..}`.
 */
export function version(): string;

/**
 * The document API's JSON wire over the loaded documents: request JSON in, response JSON out (never
 * throws). Document ids are `"s<sourceId>"`; the current document is the last one loaded.
 */
export function worker_call(request: string): string;

/**
 * Drop every retained model without starting a load. Used when a JT load
 * (handled by the separate JT wasm module) replaces the scene: the packed
 * buffers are new, so keeping the old semantic models would only pin heap.
 */
export function worker_clear_models(): void;

/**
 * Feed the next slice of a source file that is being reopened as an editable document.
 */
export function worker_edit_chunk(chunk: Uint8Array): void;

/**
 * Open the fed bytes as the editable twin of viewer source `source_id` and return its document id
 * (`"edit<sourceId>"`). The viewer's own document is pruned to metadata and read-only; entity ids match.
 */
export function worker_edit_finish(source_id: number): string;

/**
 * `{"type", "globalId", "name"}` of any IfcRoot entity, JSON.
 */
export function worker_element_info(source_id: number, entity_id: number): string | undefined;

/**
 * The accumulated documents, merged as `worker_export_run` merges them, as a CAFM-Connect 3.0 file in ifcXML
 * (`document.exportCafmConnect`): sites, buildings, storeys and rooms with their bodies, quantities and DIN 277 room
 * use types. It needs no licence key and carries no evaluation text. `name`: the file name without extension;
 * `time_stamp`: ISO 8601, from the page's clock; `overrides`: JSON `{ "<room GlobalId>": "<DIN 277 code>" | "" }`, room
 * use types set by hand ("" or "{}" for none). Returns `{ data: Uint8Array, warnings: string[], entities: number }`
 * (entities = rooms) and `report`, the op's result as JSON text (`roomList`: one row per room).
 */
export function worker_export_cafm_connect(name: string, time_stamp: string, overrides: string): any;

/**
 * Fails with the reason when the accumulated documents cannot be one IFC file (`Session::check_mergeable`): called
 * before `worker_export_run` when that file is the output, not when GLB or XKT is made from it.
 */
export function worker_export_check(): void;

/**
 * Feed the next slice of the current source file (same sniffing as the load
 * path, so `.ifczip` sources work too).
 */
export function worker_export_chunk(chunk: Uint8Array): void;

/**
 * Finish the current source file; `selection` holds the entity ids of the
 * selected elements in this file (empty = whole file).
 */
export function worker_export_file_done(selection: Uint32Array): void;

/**
 * Add a viewer source that is not IFC (a mesh, point-cloud, CAD, USD or LandXML file the viewer packed) to the export as
 * one more IFC document: one IfcBuildingElementProxy per packed element with its triangles (IfcTriangulatedFaceSet, an
 * IfcFacetedBrep / surface model in IFC2X3), its colour and a `Source` property set, in a storey named after the file. The
 * document takes the schema, length and angle unit of the first IFC already fed (IFC4 in metres without one; metres for a
 * length unit other than mm, cm, dm, m or km, which `document.create` has no name for), so it merges with them. `pack` is
 * the source's packed scene, `tree` its spatial tree JSON (element names), `placement` its viewer placement
 * and `frame` the viewer placement of the first IFC source (column-major 4x4s, metres; empty = identity): the meshes are
 * written in that IFC's own coordinates. `selection` limits it to those entity ids; `selected` = the export is of a
 * selection, so the document's elements are its selection. Returns the number of elements written (0 = nothing to add,
 * no document).
 */
export function worker_export_meshes(name: string, kind: string, pack: Uint8Array, tree: string | null | undefined, placement: Float64Array, frame: Float64Array, selection: Uint32Array, selected: boolean): number;

/**
 * Drop any accumulated export state and start over.
 */
export function worker_export_reset(): void;

/**
 * Run the export over the accumulated documents (with a valid `licence_key` byte-identical to the CLI's split and
 * merge; without, the file carries the "Evaluation version" text next to `bounds` = the world box of the viewed
 * scene `[min x, y, z, max x, y, z]` in metres). Returns `{ data: Uint8Array, warnings: string[], entities: number }`.
 */
export function worker_export_run(licence_key: string, now_unix: number, bounds?: Float64Array | null): any;

/**
 * Run the export over the accumulated documents as one I3S scene layer package. `wkid`: the EPSG code of the model
 * coordinates when no file declares one in IfcProjectedCRS (0 = none; it must equal a declared one); `output_wkid`: the
 * layer CRS, 4326 a global layer in WGS 84, 0 the CRS the files declare, else a projected EPSG code; `names` the file name of each
 * document (the SourceFile attribute), `layer_name` the layer's name. IfcSpace elements are left out; a non-empty
 * selection of a file limits it to those elements. A refused CRS leaves the documents for another call; any other
 * outcome uses them up. Without a valid `licence_key` the layer carries the evaluation
 * marker feature and " - evaluation version" in its name. `on_progress(phase, done, total)`. Returns
 * `{ chunks: Uint8Array[], warnings: string[], log: string[], summary: string }`: the package in order, and the
 * summary JSON of the converter's manifest ("i3s").
 */
export function worker_export_slpk(licence_key: string, now_unix_ms: number, wkid: number, output_wkid: number, names: Array<any>, layer_name: string, circle_segments: number, on_progress: Function): any;

/**
 * STEP header and project length unit of one retained model, JSON (`queries::file_info_json`).
 */
export function worker_file_info(source_id: number): string | undefined;

/**
 * IFC coordinate-operation georeference for one retained model, JSON.
 */
export function worker_georeference(source_id: number): string | undefined;

export function worker_georeferencing(source_id: number): string | undefined;

export function worker_georeferencing_action(request: string): string;

/**
 * Whole-buffer load: begin + one chunk + finish (kept for callers that
 * already hold the full file, e.g. small drops and tests).
 */
export function worker_load(data: Uint8Array, on_progress: Function, on_snapshot: Function, circle_segments: number, render_sharp_edges: boolean, clear_existing: boolean, orphaned_elements_mode: string): any;

/**
 * Start a chunked load, dropping any previous ingest state.
 */
export function worker_load_begin(circle_segments: number, render_sharp_edges: boolean, clear_existing: boolean, orphaned_elements_mode: string): void;

/**
 * Feed the next slice of the input file. Fails fast on header problems
 * (missing HEADER/DATA, unsupported schema) so the main thread can stop
 * pumping early.
 */
export function worker_load_chunk(chunk: Uint8Array): void;

/**
 * Finish the chunked load: complete the parse, tessellate, pack. Blocks the
 * worker; `on_progress(phase, done, total)` fires throttled (phases:
 * "parse", "geom", "pack") and `on_snapshot(Uint8Array)` with a packed
 * preview of the elements finished so far. Returns
 * `{ packed: Uint8Array, tree: string|undefined, groupings: string, sourceId: number, heapMB: number,
 * edgesAvailable: boolean, edgesDeferred: boolean, lineLayers: Float32Array[], lineOwners: Uint32Array[], entityClasses: string[], warnings: string[] }`:
 * `warnings` says what of the file could not be read or was left out (a truncated file loads without an error): a host has
 * to show them.
 * `lineLayers` holds the drafting line segments per layer, `lineOwners` the entity id of each segment. `edgesDeferred`: the scene is
 * over the sharp-edge triangle budget and stays for `worker_sharp_edges(true)`. `entityClasses`: the classes of the file's records,
 * from before the metadata prune.
 * `for_export`: the scene is made for an export (GLB, XKT, USD) and runs the passthrough needle passes on every mesh, as the
 * CLI does; a view runs them on the first meshes only. `on_snapshot` null: no previews, and none of their re-packs.
 */
export function worker_load_finish(on_progress: Function, on_snapshot?: Function | null, for_export?: boolean | null): any;

/**
 * Split load: hand over the next piece of the file, in file order, as `ingest_piece_finish` made it; `worker_load_begin`
 * comes before the first and `worker_load_finish` after the last. `wait_ms`: what the piece took since the one before
 * it, `bytes`: its share of the file, both for the statistics of the load. `false`: the piece does not join the one
 * before it (`StoreStitcher::add`); the ingest is dropped and the host loads the file with `worker_load_chunk`.
 */
export function worker_load_piece(piece: any, wait_ms: number, bytes: number): boolean;

/**
 * Merge source meshes by exact colour only. Keeps all triangles and normals, without touching the IFC or RUN.
 */
export function worker_merge_meshes(positions: Float32Array, normals: Float32Array, groups: Uint32Array, colors: Float32Array, center: Float64Array): any;

/**
 * Finish the chunked load WITHOUT geometry: complete the parse and keep the file as a metadata-only
 * document (no tessellation, no CSG), for a host that draws the geometry from another source (XKT,
 * GLB) and needs the tree and the property queries only. Works on a full IFC and on the metadata IFC
 * of the converter (`-m x.ifc`). Returns `{ tree: string|undefined, sourceId: number, warnings: string[] }`.
 */
export function worker_metadata_finish(): any;

/**
 * Number of documents the engine holds (loaded models and their editable twins).
 */
export function worker_model_count(): number;

/**
 * Parser worker: the opening group of each of `entity_ids` in document `doc_id` (the editable twin), for
 * `worker_outer_shape_model_bodies` (`ifc_session::geometry::opening_groups`); throws the API error JSON for an unknown
 * document.
 */
export function worker_opening_groups(doc_id: string, entity_ids: Uint32Array): Uint32Array;

/**
 * extractOuterShape (the converter's `--extractOuterShape` rules, `quality` 1..3) on triangles in viewer space, e.g. from
 * `Viewer.element_triangle_parts`. `positions` holds nine coordinates per triangle, `groups` one mesh instance per
 * triangle, `colors` the sRGB RGBA of each instance, `center` the viewer's base centre. `on_progress` receives 0..1.
 * Returns `{ kept: Uint8Array, removed: Uint8Array, keptPerGroup: Uint32Array }`: packed scenes of the kept and of the
 * removed triangles (for `Viewer.preview_append_scene`) and the kept count per group.
 */
export function worker_outer_shape(positions: Float32Array, groups: Uint32Array, colors: Float32Array, center: Float64Array, quality: number, on_progress: Function): any;

/**
 * Parser worker: the `ElementClass` byte of each entity of viewer source `source_id` (type and site containment);
 * zeros when the source is no IFC document (GLB, XKT).
 */
export function worker_outer_shape_classes(source_id: number, entity_ids: Uint32Array): Uint8Array;

export function worker_outer_shape_federation_gpu(positions: Float32Array, groups: Uint32Array, colors: Float32Array, group_element: Uint32Array, counts: Uint32Array, proxy: Uint8Array, proxy_triangles: Uint32Array, center: Float64Array, offsets: Uint32Array, targets: Uint32Array, merge: boolean): any;

/**
 * Shared visibility across the federation. Offsets delimit each source model's elements; only target model indices
 * are simplified and retained. Placements hold one column-major matrix per model (geometry is already in viewer space).
 * `transparent_opaque` false: groups with an alpha below 0.999 are tested like the others, but hide nothing.
 */
export function worker_outer_shape_federation_run(positions: Float32Array, groups: Uint32Array, colors: Float32Array, group_element: Uint32Array, element_classes: Uint8Array, center: Float64Array, placements: Float64Array, offsets: Uint32Array, targets: Uint32Array, quality: number, simplify: number, detail_size: number, keep_whole_meshes: boolean, transparent_opaque: boolean, merge: boolean, on_progress: Function, view_directions?: number | null, resolution?: number | null): any;

/**
 * IFC payload of the last run for `worker_replace_bodies`: `{ status: Uint8Array, positions: Float32Array, owners:
 * Uint32Array, colorOf: Uint32Array, colors: Float32Array }`. The triangles are the kept ones of the rewritten
 * elements in viewer space, with the run element and the colour index of each; `colors` holds sRGB RGBA. `groups`
 * holds the opening group of each run element (`worker_opening_groups`, 0 none): an untouched element of a group with a
 * rewritten one is rewritten too, with all its kept triangles, here and in the swap. A host loses its openings only
 * when all its parts change, and a kept opening would cut the kept triangles again.
 */
export function worker_outer_shape_model_bodies(groups: Uint32Array): any;

/**
 * Import a GPU mask result. Only kept triangles cross to this worker; counts refer to all source elements.
 */
export function worker_outer_shape_model_gpu(positions: Float32Array, groups: Uint32Array, colors: Float32Array, group_element: Uint32Array, counts: Uint32Array, proxy: Uint8Array, simplified: Uint32Array, center: Float64Array, merge: boolean): any;

/**
 * The pack of the kept triangles of the last run again, merged by colour or not.
 */
export function worker_outer_shape_model_preview(merge: boolean): Uint8Array;

export function worker_outer_shape_model_release(model: number): void;

/**
 * The pack of the triangles the last run removed (read triangles of simplified elements not included).
 */
export function worker_outer_shape_model_removed(): Uint8Array;

/**
 * Outer shape of one model: simplify (`simplify` bits 1 outdoor, 2 facade; the axes are the columns of the rotation of
 * `placement`), the outer shape of the triangles with the proxies in place of the simplified elements, then each proxy
 * kept whole when any of its triangles is kept. Viewer-space input: `positions` nine coordinates per triangle, `groups`
 * one instance group per triangle, `colors` the sRGB RGBA and `group_element` the run element of each group,
 * `element_classes` one `ElementClass` byte per run element (empty: no classes; there are then max(group_element) + 1
 * run elements), `center` the viewer base centre, `placement` the 16 values (column-major) of the upload placement of the
 * model. `on_progress` receives 0..1. The run stays for the other `worker_outer_shape_model_*` calls. Returns
 * `{ preview: Uint8Array, status: Uint8Array, proxy: Uint8Array, stats: string }`: the pack of the kept triangles (for
 * `Viewer.preview_append_scene`), per run element the status (0 untouched, 1 rewritten, 2 dropped) and the proxy kind
 * (0 none, 1 outdoor, 2 facade), and JSON `{ elements, untouched, rewritten, dropped, trianglesBefore, trianglesAfter,
 * outdoor, facade, simplifiedBefore, simplifiedAfter, simplifyMs, shapeMs, packMs }`. A zero-area triangle does not
 * change the status, but with a visibility test (`quality` 1..3) an element without another one is dropped.
 */
export function worker_outer_shape_model_run(positions: Float32Array, groups: Uint32Array, colors: Float32Array, group_element: Uint32Array, element_classes: Uint8Array, center: Float64Array, placement: Float64Array, quality: number, simplify: number, detail_size: number, keep_whole_meshes: boolean, merge: boolean, on_progress: Function): any;

/**
 * Select a source model partition before a preview/payload request. No visibility work or geometry copying.
 */
export function worker_outer_shape_model_select(model: number): void;

/**
 * Swap pack of the last run for `Viewer.replace_model_elements`; the run elements of `unchanged` (IFC write skipped
 * them) keep their geometry. Not merged: one pack element per rewritten element (`elements`: its run element), `cleared`
 * the rewritten and dropped run elements, `passive` 0. Merged: the run elements of `hidden` (hidden in the view) stay
 * as without merge, so they stay hidden; the kept triangles of the others follow as one pack element per colour bucket,
 * `cleared` also holds these others, `passive` is the bucket count. `preservedEdges` names unchanged run elements whose
 * uploaded edges must survive (including when merged). With `edges`: new edges for rewritten elements only, in viewer
 * space, with owners (run element, or run element count + bucket); none over the edge budgets.
 * Returns `{ pack, elements, cleared, passive, preservedEdges, edges?, edgeOwners? }`.
 */
export function worker_outer_shape_model_swap(merge: boolean, unchanged: Uint32Array, hidden: Uint32Array, edges: boolean): any;

/**
 * `format` = "usda", "usdc" or "usdz"; `tree` = the spatial tree JSON of the model.
 */
export function worker_pack_usd(pack: Uint8Array, tree: string | null | undefined, format: string): Uint8Array;

/**
 * VTK XML PolyData (`.vtp`) of the pack for ParaView: the scene of the USD export, written by xeo-gltf `vtk` (Z up, map
 * coordinates, element / type / storey cell data).
 */
export function worker_pack_vtk(pack: Uint8Array, tree?: string | null): Uint8Array;

/**
 * Lazily decode property sets belonging to one element (or spatial node).
 */
export function worker_properties(source_id: number, entity_id: number): string | undefined;

/**
 * Rail/Road axes with world-metre segment pairs. No IFC bytes are changed.
 */
export function worker_rail_axes(source_id: number): string | undefined;

/**
 * Drop one retained model (its document and editable twin) while the others stay: a host that unloads
 * models one at a time frees their heap without a full clear. Unknown ids are ignored.
 */
export function worker_release_model(source_id: number): void;

/**
 * Parser worker: write the IFC payload of `worker_outer_shape_model_bodies` into document `doc_id` (the editable twin)
 * as one change. `entity_ids` and `status` hold one entry per run element; `positions` (viewer space), `owners` (run
 * element) and `color_of` (index into the sRGB RGBA `colors`) describe the triangles. Each corner goes to world metres
 * as placement^-1 * (v + center) in f64; the weld distance of an element is max(1e-5, 4 * f32::EPSILON * max |v|)
 * metres. Rewritten elements get a new body of their triangles, dropped ones lose their body. With `drop_untested` (a
 * visibility test ran) every other product with a body loses it too, as untested counts as inside, but for the openings
 * of a host that keeps them: the result lists them under "untested" (`Session::replace_tested_bodies`). Returns
 * `{"result": .., "warnings": [..]}` (`Session::replace_bodies`); throws the API error JSON or a text for bad input.
 */
export function worker_replace_bodies(doc_id: string, entity_ids: Uint32Array, status: Uint8Array, positions: Float32Array, owners: Uint32Array, color_of: Uint32Array, colors: Float32Array, center: Float64Array, placement: Float64Array, drop_untested: boolean): string;

/**
 * Save document `doc_id` (`document.save`: validation first, the dirty flag as usual) as bytes that only this engine
 * reads back, through `worker_load_chunk`, `worker_edit_chunk` and `worker_export_chunk`: for a host that keeps an
 * edited model to load, edit or export it again. They are no IFC for other programs, so they carry no evaluation
 * text. Throws the API error JSON.
 */
export function worker_save_sealed(doc_id: string): Uint8Array;

/**
 * Continue the source-id sequence of a replaced worker: every id handed out from here on is at least `next`, so a
 * model appended after a worker respawn cannot take the id of one the page still shows. A replacing load still
 * restarts the sequence, because the page drops every model with it.
 */
export function worker_seed_source_id(next: number): void;

/**
 * Set the licence key ("" = none) for the saves of `worker_call` (`document.save`, `document.exportSubset` with
 * `bytes`): without a valid key they carry the "Evaluation version" text. The key stays set when models are cleared.
 * `now_unix`: seconds, from the page's clock. Returns `{"state":"licensed"|"evaluation"|"invalid"|"expired","expires":<unix>}`.
 */
export function worker_set_licence_key(key: string, now_unix: number): string;

export function worker_set_load_profiling(enabled: boolean): void;

/**
 * Compute dark structural edge lines of every model loaded since the last pass, after they are visible. The budgets
 * count over all of them. Over the line budget the pass keeps the edges of the largest instances, up to
 * `EDGE_FORCED_LINE_BUDGET`. `force` (the user asked for the lines) lifts the triangle budget and the heap gate. Returns
 * `{ sources, edges, edgeElements, edgeTotal, deferred, heapMB }`: `edges[i]` and `edgeElements[i]` belong to model
 * `sources[i]`, `deferred` means an unforced pass went over the triangle budget or the heap gate and the scenes stay for a forced one,
 * `edgeTotal` is the segment count of the whole scenes after a pass of the largest instances.
 */
export function worker_sharp_edges(force: boolean): any;

/**
 * Bytes produced by the last `worker_call` (`document.save` without a path, packs), once.
 */
export function worker_take_bytes(): Uint8Array | undefined;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_gpuoutershape_free: (a: number, b: number) => void;
    readonly __wbg_viewer_free: (a: number, b: number) => void;
    readonly gpuoutershape_metadata: (a: number) => any;
    readonly gpuoutershape_read: (a: number, b: number, c: number) => any;
    readonly gpuoutershape_show_removed: (a: number, b: number) => [number, number];
    readonly gpuoutershape_show_removed_elements: (a: number, b: number, c: number, d: number) => [number, number];
    readonly viewer_add_line_layer: (a: number, b: number, c: any, d: number, e: number) => any;
    readonly viewer_add_model_elements: (a: number, b: any, c: number) => [number, number, number];
    readonly viewer_add_packed_scene: (a: number, b: any) => [number, number, number];
    readonly viewer_add_packed_scene_transformed: (a: number, b: any, c: any) => [number, number, number];
    readonly viewer_add_points: (a: number, b: any) => void;
    readonly viewer_add_section_curve: (a: number, b: number, c: any, d: any, e: number) => [number, number, number];
    readonly viewer_anchor: (a: number, b: number, c: number) => void;
    readonly viewer_anchor_if_bbox_center: (a: number, b: number, c: number) => void;
    readonly viewer_anchor_pick: (a: number, b: number, c: number) => any;
    readonly viewer_appearance_state: (a: number) => [number, number];
    readonly viewer_base_center: (a: number) => any;
    readonly viewer_begin_load: (a: number) => void;
    readonly viewer_begin_view_direction_animation: (a: number, b: number, c: number, d: number) => number;
    readonly viewer_camera_axes: (a: number) => [number, number];
    readonly viewer_camera_state: (a: number) => any;
    readonly viewer_can_replace_model_elements: (a: number, b: number, c: number) => number;
    readonly viewer_cancel_load_framing: (a: number) => void;
    readonly viewer_cancel_view_animation: (a: number) => void;
    readonly viewer_clear_element_tints: (a: number) => void;
    readonly viewer_clear_hover: (a: number) => void;
    readonly viewer_clear_model_elements: (a: number, b: number, c: number) => [number, number];
    readonly viewer_clear_preview_scene: (a: number) => void;
    readonly viewer_clear_scene: (a: number) => void;
    readonly viewer_clear_section_curves: (a: number) => void;
    readonly viewer_clear_selection: (a: number) => void;
    readonly viewer_clear_sharp_edges: (a: number) => void;
    readonly viewer_clear_terrain: (a: number) => void;
    readonly viewer_create: (a: any) => any;
    readonly viewer_cursor_terrain_point: (a: number, b: number, c: number) => [number, number];
    readonly viewer_cursor_world_point: (a: number, b: number, c: number) => any;
    readonly viewer_element_bounds: (a: number, b: number, c: number) => [number, number];
    readonly viewer_element_display_transforms: (a: number, b: number, c: number) => [number, number];
    readonly viewer_element_geometry_status: (a: number, b: number) => [number, number];
    readonly viewer_element_source_triangle_parts: (a: number, b: number, c: number) => any;
    readonly viewer_element_triangle_parts: (a: number, b: number) => any;
    readonly viewer_element_triangles: (a: number, b: number) => any;
    readonly viewer_fit_axis_curve: (a: number) => void;
    readonly viewer_fit_elements: (a: number, b: number, c: number) => void;
    readonly viewer_fit_view: (a: number) => void;
    readonly viewer_focus_at: (a: number, b: number, c: number) => any;
    readonly viewer_frame: (a: number) => [number, number, number];
    readonly viewer_geometry_revision: (a: number) => number;
    readonly viewer_hidden_handles: (a: number, b: number, c: number) => any;
    readonly viewer_hover: (a: number, b: number, c: number) => any;
    readonly viewer_hover_section_curve: (a: number, b: number, c: number) => void;
    readonly viewer_improve_load_framing: (a: number, b: number, c: number) => any;
    readonly viewer_is_orthographic: (a: number) => number;
    readonly viewer_iso_view: (a: number) => void;
    readonly viewer_isolate: (a: number, b: number, c: number) => void;
    readonly viewer_keep_camera: (a: number) => void;
    readonly viewer_orbit: (a: number, b: number, c: number) => void;
    readonly viewer_outer_shape_federation_gpu: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: any, q: number, r: number, s: number, t: number) => any;
    readonly viewer_outer_shape_gpu: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: any) => any;
    readonly viewer_outer_shape_handles: (a: number) => [number, number];
    readonly viewer_pan: (a: number, b: number, c: number) => void;
    readonly viewer_pan_end: (a: number) => void;
    readonly viewer_pan_start: (a: number, b: number, c: number) => any;
    readonly viewer_pan_to: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly viewer_pick: (a: number, b: number, c: number) => any;
    readonly viewer_pick_area: (a: number, b: number, c: number, d: number, e: number) => any;
    readonly viewer_pick_hit: (a: number, b: number, c: number) => any;
    readonly viewer_pick_section_curve: (a: number, b: number, c: number) => any;
    readonly viewer_preview_append_scene: (a: number, b: any) => [number, number];
    readonly viewer_preview_model_sharp_edges: (a: number, b: number, c: number) => void;
    readonly viewer_preview_outer_shape_scenes: (a: number, b: any) => [number, number];
    readonly viewer_probe: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => any;
    readonly viewer_register_model: (a: number, b: number) => void;
    readonly viewer_repaint: (a: number) => void;
    readonly viewer_replace_model_elements: (a: number, b: any, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number];
    readonly viewer_resize: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_restore_appearance_state: (a: number, b: number, c: number) => void;
    readonly viewer_scene_bounds: (a: number) => [number, number];
    readonly viewer_section_curve_sample: (a: number, b: number, c: number) => any;
    readonly viewer_select: (a: number, b: number, c: number) => number;
    readonly viewer_select_only: (a: number, b: number, c: number) => void;
    readonly viewer_selected_handles: (a: number) => any;
    readonly viewer_set_antialiasing: (a: number, b: number) => void;
    readonly viewer_set_axis_curtain: (a: number, b: any, c: any) => [number, number];
    readonly viewer_set_background_color: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_set_camera_state: (a: number, b: any) => number;
    readonly viewer_set_clip_planes: (a: number, b: any) => void;
    readonly viewer_set_curve_pick_mode: (a: number, b: number, c: number) => void;
    readonly viewer_set_element_alpha: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_set_element_fade: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_set_element_heat: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly viewer_set_element_offsets: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly viewer_set_element_tilted_offsets: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly viewer_set_element_tint: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_set_field_of_view: (a: number, b: number) => void;
    readonly viewer_set_georeference_check: (a: number, b: any, c: any, d: number) => [number, number];
    readonly viewer_set_line_layer_visible: (a: number, b: number, c: number) => void;
    readonly viewer_set_model_hidden: (a: number, b: number, c: number) => number;
    readonly viewer_set_model_sharp_edges: (a: number, b: number, c: any, d: number, e: number) => number;
    readonly viewer_set_orthographic: (a: number, b: number) => void;
    readonly viewer_set_packed_scene: (a: number, b: any) => [number, number, number];
    readonly viewer_set_packed_scene_transformed: (a: number, b: any, c: any) => [number, number, number];
    readonly viewer_set_probe_passable: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_set_sharp_edges: (a: number, b: any, c: number, d: number) => void;
    readonly viewer_set_sharp_edges_visible: (a: number, b: number) => void;
    readonly viewer_set_source_sharp_edges: (a: number, b: number, c: any, d: number, e: number) => number;
    readonly viewer_set_space_transparency: (a: number, b: number) => void;
    readonly viewer_set_terrain_lines: (a: number, b: any, c: number, d: number, e: number, f: number) => void;
    readonly viewer_set_terrain_map: (a: number, b: any, c: any, d: any, e: number) => void;
    readonly viewer_set_terrain_map_detail: (a: number, b: number, c: any, d: number, e: number, f: number) => void;
    readonly viewer_set_terrain_map_opacity: (a: number, b: number) => void;
    readonly viewer_set_terrain_pick_triangles: (a: number, b: any) => void;
    readonly viewer_set_terrain_triangles: (a: number, b: any, c: number, d: number, e: number, f: number) => void;
    readonly viewer_set_terrain_visible: (a: number, b: number) => void;
    readonly viewer_set_transparent: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_set_visible: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_show_all: (a: number) => void;
    readonly viewer_space_handles: (a: number) => any;
    readonly viewer_stats: (a: number) => [number, number];
    readonly viewer_step_view_animation: (a: number, b: number) => number;
    readonly viewer_unload_model: (a: number, b: number) => number;
    readonly viewer_update_model_sharp_edges: (a: number, b: number, c: any, d: number, e: number, f: number, g: number, h: number, i: number) => number;
    readonly viewer_view_direction: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_view_target_camera_axes: (a: number) => [number, number];
    readonly viewer_zoom: (a: number, b: number, c: number, d: number) => void;
    readonly viewer_zoom_pick: (a: number, b: number, c: number, d: number) => any;
    readonly start: () => void;
    readonly worker_merge_meshes: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number) => [number, number, number];
    readonly worker_opening_groups: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly worker_outer_shape_classes: (a: number, b: number, c: number) => [number, number];
    readonly worker_outer_shape_federation_gpu: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: number, q: number, r: number, s: number, t: number, u: number) => [number, number, number];
    readonly worker_outer_shape_federation_run: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: number, q: number, r: number, s: number, t: number, u: number, v: number, w: number, x: number, y: any, z: number, a1: number) => [number, number, number];
    readonly worker_outer_shape_model_bodies: (a: number, b: number) => [number, number, number];
    readonly worker_outer_shape_model_gpu: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: number, q: number) => [number, number, number];
    readonly worker_outer_shape_model_preview: (a: number) => [number, number, number];
    readonly worker_outer_shape_model_release: (a: number) => void;
    readonly worker_outer_shape_model_removed: () => [number, number, number];
    readonly worker_outer_shape_model_run: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: number, q: number, r: number, s: number, t: any) => [number, number, number];
    readonly worker_outer_shape_model_select: (a: number) => [number, number];
    readonly worker_outer_shape_model_swap: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly worker_replace_bodies: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: number, q: number, r: number, s: number) => [number, number, number, number];
    readonly ingest_piece_chunk: (a: number, b: number) => [number, number, number];
    readonly ingest_piece_finish: () => [number, number, number];
    readonly worker_call: (a: number, b: number) => [number, number];
    readonly worker_edit_chunk: (a: number, b: number) => [number, number];
    readonly worker_edit_finish: (a: number) => [number, number, number, number];
    readonly worker_element_info: (a: number, b: number) => [number, number];
    readonly worker_export_cafm_connect: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly worker_export_check: () => [number, number];
    readonly worker_export_chunk: (a: number, b: number) => [number, number];
    readonly worker_export_file_done: (a: number, b: number) => [number, number];
    readonly worker_export_meshes: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number) => [number, number, number];
    readonly worker_export_run: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly worker_file_info: (a: number) => [number, number];
    readonly worker_georeference: (a: number) => [number, number];
    readonly worker_georeferencing: (a: number) => [number, number];
    readonly worker_georeferencing_action: (a: number, b: number) => [number, number];
    readonly worker_load: (a: number, b: number, c: any, d: any, e: number, f: number, g: number, h: number, i: number) => [number, number, number];
    readonly worker_load_begin: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly worker_load_chunk: (a: number, b: number) => [number, number];
    readonly worker_load_finish: (a: any, b: number, c: number) => [number, number, number];
    readonly worker_load_piece: (a: any, b: number, c: number) => [number, number, number];
    readonly worker_metadata_finish: () => [number, number, number];
    readonly worker_outer_shape: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: any) => [number, number, number];
    readonly worker_properties: (a: number, b: number) => [number, number];
    readonly worker_rail_axes: (a: number) => [number, number];
    readonly worker_release_model: (a: number) => void;
    readonly worker_save_sealed: (a: number, b: number) => [number, number, number];
    readonly worker_set_licence_key: (a: number, b: number, c: number) => [number, number];
    readonly worker_set_load_profiling: (a: number) => void;
    readonly worker_sharp_edges: (a: number) => [number, number, number];
    readonly worker_take_bytes: () => any;
    readonly worker_seed_source_id: (a: number) => void;
    readonly worker_model_count: () => number;
    readonly ingest_piece_begin: (a: number, b: number) => void;
    readonly worker_export_reset: () => void;
    readonly worker_clear_models: () => void;
    readonly licence_status: (a: number, b: number, c: number) => [number, number];
    readonly version: () => [number, number];
    readonly worker_pack_usd: (a: any, b: number, c: number, d: number, e: number) => [number, number, number, number];
    readonly worker_pack_vtk: (a: any, b: number, c: number) => [number, number, number, number];
    readonly i3s_crs_supported: (a: number) => number;
    readonly worker_export_slpk: (a: number, b: number, c: number, d: number, e: number, f: any, g: number, h: number, i: number, j: any) => [number, number, number];
    readonly wasm_bindgen_e5b56900f987f3b9___convert__closures_____invoke___wasm_bindgen_e5b56900f987f3b9___JsValue__core_9b3796e30d99ddb7___result__Result_____wasm_bindgen_e5b56900f987f3b9___JsError___true_: (a: number, b: number, c: any) => [number, number];
    readonly wasm_bindgen_e5b56900f987f3b9___convert__closures_____invoke___js_sys_b717609f51f566e8___Function_fn_wasm_bindgen_e5b56900f987f3b9___JsValue_____wasm_bindgen_e5b56900f987f3b9___sys__Undefined___js_sys_b717609f51f566e8___Function_fn_wasm_bindgen_e5b56900f987f3b9___JsValue_____wasm_bindgen_e5b56900f987f3b9___sys__Undefined_______true_: (a: number, b: number, c: any, d: any) => void;
    readonly wasm_bindgen_e5b56900f987f3b9___convert__closures_____invoke___wasm_bindgen_e5b56900f987f3b9___JsValue______true_: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_e5b56900f987f3b9___convert__closures_____invoke___wasm_bindgen_e5b56900f987f3b9___JsValue______true__2: (a: number, b: number, c: any) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
