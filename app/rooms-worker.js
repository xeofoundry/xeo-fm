// @ts-check
// The room half of xeo-fm: runs the library's CAFM-Connect export (`document.exportCafmConnect`) over the model. Its
// report is the room book (one row per room: storey, names, DIN 277 use type and where it came from, net floor area,
// height); its data is the CAFM-Connect 3.0 file. Room use types set by hand go in as `overrides`.
import init, { worker_export_cafm_connect, worker_export_chunk, worker_export_file_done, worker_export_reset } from './pkg/viewer_wasm.js';

/** @typedef {{ id: number, file: Blob, name: string, overrides: Record<string, string> }} Request */

/** @type {{ postMessage: (message: unknown, transfer?: Transferable[]) => void, onmessage: ((e: MessageEvent) => void) | null }} */
const scope = /** @type {any} */ (self);
const ready = init();
let pending = Promise.resolve();

scope.onmessage = (/** @type {MessageEvent<Request>} */ e) => {
  pending = pending.then(() => handle(e.data));
};

/** @param {Request} msg */
async function handle(msg) {
  try {
    await ready;
    worker_export_reset();
    const reader = msg.file.stream().getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) worker_export_chunk(chunk.value);
    worker_export_file_done(new Uint32Array());
    const timeStamp = new Date().toISOString().slice(0, 19);
    const out = worker_export_cafm_connect(msg.name, timeStamp, JSON.stringify(msg.overrides));
    const result = { data: out.data, warnings: out.warnings, report: JSON.parse(out.report) };
    scope.postMessage({ id: msg.id, result }, [out.data.buffer]);
  } catch (err) {
    scope.postMessage({ id: msg.id, error: err instanceof Error ? err.message : String(err) });
  }
}
