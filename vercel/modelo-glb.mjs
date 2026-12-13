// Convierte el modelo del sitio (sitio/model-d.json: glTF con el buffer en base64) en un .glb con
// EXT_meshopt_compression, SIN PÉRDIDA: no cuantiza, no reordena vértices ni triángulos, no aplica filtros.
// Solo comprime los bytes de cada bufferView, así que el visor recibe exactamente los mismos números
// (importa: recorta y rearma geometría por coordenadas locales). Al final decodifica todo y lo compara
// byte por byte con el original; si algo no coincide, corta sin escribir nada.
//
// Lo llama vercel/optimizar-sitio.rb. Uso: node vercel/modelo-glb.mjs entrada.json salida.glb
// Necesita solo Node: el codificador de meshoptimizer (MIT) está copiado en vercel/lib/.
import fs from 'node:fs';
import { MeshoptEncoder } from './lib/meshopt_encoder.mjs';
import { MeshoptDecoder } from './lib/meshopt_decoder.mjs';

const [inp, out] = process.argv.slice(2);
if (!inp || !out) { console.error('uso: node vercel/modelo-glb.mjs entrada.json salida.glb'); process.exit(2); }
await MeshoptEncoder.ready; await MeshoptDecoder.ready;

const json = JSON.parse(fs.readFileSync(inp, 'utf8'));
const fail = msg => { console.error('modelo-glb: ' + msg); process.exit(1); };
if (json.buffers?.length !== 1 || !json.buffers[0].uri?.startsWith('data:')) fail('esperaba un solo buffer en base64');
const src = Buffer.from(json.buffers[0].uri.slice(json.buffers[0].uri.indexOf(',') + 1), 'base64');

const SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4};
const COMPS = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16};
const align4 = n => Math.ceil(n / 4) * 4;
const byView = new Map();
json.accessors.forEach(a => { if (a.bufferView !== undefined) (byView.get(a.bufferView) || byView.set(a.bufferView, []).get(a.bufferView)).push(a); });

const packed = [], plain = [];   // datos comprimidos (buffer 0, el BIN del .glb) y el tamaño sin comprimir (buffer 1, sin datos)
let packedLen = 0, plainLen = 0;
const checks = [];
json.bufferViews.forEach((v, i) => {
  const acc = byView.get(i) || [];
  if (acc.length !== 1 || (acc[0].byteOffset || 0) !== 0) fail(`bufferView ${i}: esperaba un accessor que empiece en 0`);
  const a = acc[0], data = src.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
  let mode, size, count = a.count;
  if (v.target === 34963) {   // índices: INDICES conserva el orden exacto (TRIANGLES rotaría los vértices de cada triángulo)
    mode = 'INDICES'; size = SIZE[a.componentType];
    if (size !== 2 && size !== 4) fail(`bufferView ${i}: índices de ${size} bytes`);
  } else {
    mode = 'ATTRIBUTES'; size = v.byteStride || SIZE[a.componentType] * COMPS[a.type];
    if (size % 4) fail(`bufferView ${i}: elementos de ${size} bytes (meshopt pide múltiplos de 4)`);
  }
  if (count * size !== v.byteLength) fail(`bufferView ${i}: ${count} × ${size} no da ${v.byteLength} bytes`);
  const enc = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(data), count, size, mode);
  const ext = {buffer: 0, byteOffset: packedLen, byteLength: enc.length, byteStride: size, count, mode};
  packed.push(Buffer.from(enc), Buffer.alloc(align4(enc.length) - enc.length));
  packedLen += align4(enc.length);
  checks.push({i, ext, data, enc});
  v.buffer = 1; v.byteOffset = plainLen; v.extensions = {...(v.extensions || {}), EXT_meshopt_compression: ext};
  plainLen += align4(v.byteLength);
});

// verificación: lo comprimido tiene que volver a dar los mismos bytes
for (const {i, ext, data, enc} of checks) {
  const back = new Uint8Array(ext.count * ext.byteStride);
  MeshoptDecoder.decodeGltfBuffer(back, ext.count, ext.byteStride, enc, ext.mode, 'NONE');
  if (!Buffer.from(back).equals(data)) fail(`bufferView ${i}: no vuelve igual al descomprimir`);
}

json.buffers = [{byteLength: packedLen}, {byteLength: plainLen, extensions: {EXT_meshopt_compression: {fallback: true}}}];
for (const k of ['extensionsUsed', 'extensionsRequired']) json[k] = [...new Set([...(json[k] || []), 'EXT_meshopt_compression'])];

const js = Buffer.from(JSON.stringify(json));
const jsPad = Buffer.concat([js, Buffer.alloc(align4(js.length) - js.length, 0x20)]);
const bin = Buffer.concat(packed);
const head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
head.writeUInt32LE(0x46546C67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jsPad.length + 8 + bin.length, 8);
jh.writeUInt32LE(jsPad.length, 0); jh.writeUInt32LE(0x4E4F534A, 4);
bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004E4942, 4);
fs.writeFileSync(out, Buffer.concat([head, jh, jsPad, bh, bin]));
console.log(`modelo-glb: ${(src.length / 1e6).toFixed(2)} MB de geometría → ${(fs.statSync(out).size / 1e6).toFixed(2)} MB (${checks.length} bufferViews, idénticos al descomprimir)`);
