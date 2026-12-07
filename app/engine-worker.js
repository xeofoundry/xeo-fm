// @ts-check
// The 3D half of xeo-fm: streams the model into the xeoIFC WebAssembly library and hands the page the packed scene
// (one transferable buffer), the spatial tree, the sharp edges and element properties.
import init, {
  worker_element_info,
  worker_load_begin,
  worker_load_chunk,
  worker_load_finish,
  worker_properties,
  worker_sharp_edges,
} from './pkg/viewer_wasm.js';

/** @typedef {{ id: number, type: 'load', file: Blob } | { id: number, type: 'edges' } | { id: number, type: 'element', sourceId: number, entityId: number }} Request */

/** @type {{ postMessage: (message: unknown, transfer?: Transferable[]) => void, onmessage: ((e: MessageEvent) => void) | null }} */
const scope = /** @type {any} */ (self);
const ready = init();
let pending = Promise.resolve();

// The library has one ingestion buffer: requests run one after another.
scope.onmessage = (/** @type {MessageEvent<Request>} */ e) => {
  pending = pending.then(() => handle(e.data));
};

/** @param {Request} msg */
async function handle(msg) {
  try {
    await ready;
    if (msg.type === 'load') {
      worker_load_begin(18, true, true, 'ignore'); // circle segments, sharp edges, replace the model, orphans
      const reader = msg.file.stream().getReader();
      for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) worker_load_chunk(chunk.value);
      const out = worker_load_finish(
        (/** @type {string} */ phase, /** @type {number} */ done, /** @type {number} */ total) =>
          scope.postMessage({ id: msg.id, progress: { phase, done, total } }),
        null,
      );
      const result = { packed: out.packed, tree: out.tree, sourceId: out.sourceId, warnings: out.warnings, edges: out.edgesAvailable };
      scope.postMessage({ id: msg.id, result }, [out.packed.buffer]);
    } else if (msg.type === 'edges') {
      const out = worker_sharp_edges(false);
      scope.postMessage({ id: msg.id, result: { sources: out.sources, edges: out.edges, elements: out.edgeElements } });
    } else {
      const info = worker_element_info(msg.sourceId, msg.entityId);
      const properties = worker_properties(msg.sourceId, msg.entityId);
      scope.postMessage({ id: msg.id, result: { info: info ? JSON.parse(info) : null, properties: properties ? JSON.parse(properties) : [] } });
    }
  } catch (err) {
    scope.postMessage({ id: msg.id, error: err instanceof Error ? err.message : String(err) });
  }
}
