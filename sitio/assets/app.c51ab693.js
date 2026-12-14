'use strict';
const t = (k, v) => window.I18N.t(k, v);
window.I18N.apply();

/* ================= data ================= */
const TEXTURES = [
  {k:'liso', n:'Liso'}, {k:'madera', n:'Madera'}, {k:'cepillado', n:'Metal cepillado'},
  {k:'marmol', n:'Mármol'}, {k:'terrazo', n:'Terrazo'}, {k:'metalizado', n:'Metalizado'},
  {k:'cuero', n:'Cuero'}, {k:'carbono', n:'Carbono'}, {k:'tela', n:'Tela'}
];
const TEX_KEYS = TEXTURES.map(t => t.k);
// Material and texture are global: the material (with its own surface: wood satin, brushed steel, polished gold,
// glossy glass, semi-gloss plastic) dresses the whole instrument except the keys; the texture is a printed pattern
// over everything, keys included. Color stays per part.
/* The materials on trial: ten, each one turning the instrument into another object. The 1970 wood ("madera") comes back
   with the Original button. The earlier set stays in the code (MAT_LEGACY) so saved versions still open as they were. */
const MATERIALS = [
  {k:'oro', n:'Oro'}, {k:'cromo', n:'Cromo espejo'}, {k:'acrilico', n:'Acrílico translúcido'}, {k:'carbonizada', n:'Madera carbonizada'},
  {k:'pasto', n:'Césped'}, {k:'pelo', n:'Peluche'}, {k:'dicroico', n:'Vidrio dicroico'}, {k:'porcelana', n:'Porcelana esmaltada'},
  {k:'hormigon', n:'Hormigón crudo'}, {k:'cobre', n:'Cobre oxidado'}
];
const MAT_LEGACY = ['madera','acero','panoro','plastico','terciopelo','holografico','iridiscente','goma','oxido'];
const MAT_KEYS = [...MATERIALS.map(m => m.k), ...MAT_LEGACY];
// the printed interventions on trial; "ninguna" is the No texture button. The earlier patterns stay for saved versions
const PATTERNS = [
  {k:'ninguna', n:'Ninguna'},
  {k:'pollock', n:'Pintura gestual'}, {k:'grafiti', n:'Wildstyle'}, {k:'stickers', n:'Sticker bomb'},
  {k:'puntillismo', n:'Puntillismo'}, {k:'reticula', n:'Supersurface'}, {k:'opart', n:'Op art'},
  {k:'suminagashi', n:'Suminagashi'}, {k:'delft', n:'Azul Delft'},
  {k:'dazzle', n:'Dazzle'}, {k:'serigrafia', n:'Serigrafía'}, {k:'confeti', n:'Confeti'}, {k:'leopardo', n:'Animal print'}
];
// Décollage and Bacterio left the picker on 2026-12-01, then Partitura gráfica and Cinta de escenario; they stay here so
// saved versions that use them still open
const PAT_LEGACY = ['ondas','rayas','zigzag','puntos','cuadricula','formas','circuito','garabatos','decollage','bacterio','partitura','cinta'];
const PAT_KEYS = [...PATTERNS.map(p => p.k), ...PAT_LEGACY];
// free-form patterns: printed everywhere (panel, controls, keys) and keep their own colors on "auto" ink;
// the geometric ones only go on the case
const FREE_PATTERNS = new Set(['grafiti', 'pollock', 'garabatos', 'stickers']);
// escala: size of one pattern tile on the instrument (cm); densidad/grosor/intensidad: 0–100; angulo: degrees;
// sup: where it is printed (carcasa: the case; panel: the case and the face; todo: everything, controls and keys too)
const TEX_DEF = {k:'ninguna', escala:14, densidad:50, grosor:35, angulo:0, intensidad:85, tinta:'auto', sup:'carcasa'};
const TEX_RANGE = {escala:[2,120], densidad:[0,100], grosor:[0,100], angulo:[0,180], intensidad:[0,100]};
const SUPS = ['carcasa', 'panel', 'todo'];
// where each print goes to begin with: the painted ones cover everything (as a painter would), the pasted and printed
// ones dress the case and leave the face, the controls and the keys readable
const PAT_SUP = {pollock:'todo', grafiti:'todo', puntillismo:'todo', stickers:'carcasa', decollage:'carcasa',
  bacterio:'carcasa', reticula:'carcasa', opart:'carcasa', suminagashi:'carcasa', delft:'carcasa',
  partitura:'carcasa', dazzle:'carcasa', cinta:'carcasa', serigrafia:'carcasa', confeti:'carcasa', leopardo:'carcasa'};
function patSup(k){ return PAT_SUP[k] || (FREE_PATTERNS.has(k) ? 'todo' : 'carcasa'); }
// the palette's black, white and mustard, and its brightest: red, Moog orange, lemon, acid green, turquoise, Klein blue, fuchsia
const INKS = ['#151515','#fbfbf8','#e0a526','#c2221f','#ee7a33','#f5dc1e','#9ccf1f','#14b5ad','#1a3cc4','#e3197c'];
// what "Madera" means part by part: the 1970 build (wood case, brushed aluminium shell, satin black painted face)
const CLASSIC_TEX = {cheeks:'madera', rail:'madera', body:'madera', nameboard:'madera', trim:'madera', panelCase:'cepillado'};
const CLASSIC_FIN = {panel:'mate'};
// the micro relief of the parts that keep their own finish on "Madera" (bakelite knobs, turned aluminium caps, glossy rockers)
const CLASSIC_DET = {knob:'plastico', cap:'teclas', pointer:'teclas', rockerA:'teclas', rockerB:'teclas', wheels:'plastico'};
const ZONES = [
  {k:'cheeks', g:'case', n:'Laterales', d:'Las dos tablas laterales con el borde inclinado, bajas adelante y altas atrás.', tex:true},
  {k:'rail', g:'case', n:'Frente', d:'La tabla delantera debajo del teclado.', tex:true},
  {k:'body', g:'case', n:'Cuerpo', d:'Fondo, piso de la bandeja y bloque de las ruedas.', tex:true},
  {k:'nameboard', g:'case', n:'Listón', d:'La tabla fija entre el teclado y el panel, con la placa del nombre. El panel se pliega sobre ella.', tex:true},
  {k:'trim', g:'case', n:'Moldura', d:'La moldura que corona el módulo del panel.', tex:true},
  {k:'panelCase', g:'case', n:'Caja del panel', d:'Los laterales y el dorso del módulo que se inclina, de aluminio en el original.', tex:true},
  {k:'panel', g:'case', n:'Panel frontal', d:'La placa de controles y la placa de las ruedas.', tex:true},
  {k:'legend', g:'case', n:'Serigrafía', d:'Textos, escalas y divisiones impresas en el panel.'},
  {k:'knob', g:'ctrl', n:'Perillas', d:'La falda y el cuerpo lobulado de cada perilla.'},
  {k:'cap', g:'ctrl', n:'Tapas', d:'El disco de aluminio torneado de cada perilla.'},
  {k:'pointer', g:'ctrl', n:'Indicadores', d:'La línea que marca la posición de cada perilla.'},
  {k:'rockerA', g:'ctrl', n:'Switches celestes', d:'Los interruptores celestes: los del MIXER, y MAIN OUTPUT y A-440 en OUTPUT.'},
  {k:'rockerB', g:'ctrl', n:'Switches naranjas', d:'Los interruptores naranjas de modulación: OSC. MOD, OSC. 3 CONTROL, FILTER MOD y KEYBOARD CONTROL.'},
  {k:'wheels', g:'ctrl', n:'Ruedas', d:'Ruedas de pitch y de modulación.'},
  {k:'lamp', g:'ctrl', n:'Luz piloto', d:'La lámpara de encendido de la sección OUTPUT.'},
  {k:'keysW', g:'keys', n:'Teclas blancas', d:'Las teclas naturales. Responden al color y a la textura, no al material.'},
  {k:'keysB', g:'keys', n:'Teclas negras', d:'Los sostenidos. Responden al color y a la textura, no al material.'}
];
const ALL = {k:'all', n:'Toda la carcasa', d:'Laterales, frente, cuerpo, listón, moldura y caja del panel a la vez. Después podés retocar cada pieza.', tex:true};
const ZONE_KEYS = ZONES.map(z => z.k);
const TEX_ZONES = ZONES.filter(z => z.tex).map(z => z.k);
const WOOD_PARTS = ['cheeks','rail','body','nameboard','trim'];
const CASE_PARTS = [...WOOD_PARTS, 'panelCase'];
const ZONE_NAME = Object.fromEntries([...ZONES, ALL, {k:'nameplate', n:'Placa del nombre'}].map(z => [z.k, z.n]));
// names and descriptions in the visitor's language (the Spanish above is the fallback); PRESETS go by their position
function localizeData(){
  MATERIALS.forEach(m => { m.n = t('mat.' + m.k); });
  PATTERNS.forEach(p => { p.n = t('pat.' + p.k); });
  [...ZONES, ALL].forEach(z => { z.n = t('zone.' + z.k); z.d = t('zone.' + z.k + '.d'); ZONE_NAME[z.k] = z.n; });
  ZONE_NAME.nameplate = t('zone.nameplate');
  PRESETS.forEach((p, i) => { p.n = t('preset.' + i); });
}

// woods, light to dark: maple, beech, the original walnut, teak, cherry, dark walnut, rosewood, ebony
const SW_WOOD = ['#d8b384','#c98a3e','#ad6a33','#8e5530','#843d26','#5e3a22','#3f2618','#231a15'];
// one row of neutrals (black, the original panel graphite, steel, grey, the original aluminium, sand, the ivory of the keys, white)
// one of seventies colors (red, the Moog orange rocker, mustard, olive, racing green, the blue rocker, midnight, oxblood)
// and one of vivid ones (pink, fuchsia, fluorescent orange, lemon, acid green, turquoise, Klein blue);
// the custom circle closes the last row, so the grid always ends full
const SW_GEN = ['#151515','#2b2d31','#4a4d52','#80858b','#c4c5c3','#c9b996','#f1ece0','#fbfbf8',
  '#c2221f','#ee7a33','#e0a526','#6b7236','#1f5b3a','#86bccb','#1c2d4a','#5c1a24',
  '#f4a3c4','#e3197c','#ff5a1f','#f5dc1e','#9ccf1f','#14b5ad','#1a3cc4'];

// wood: the five wooden parts; alu: the module shell; face: the control panel; colors: everything else
function preset({material = 'madera', texture = {}, tex = null, wood, alu, face, colors}){
  const c = {};
  for (const k of WOOD_PARTS) c[k] = wood;
  c.panelCase = alu; c.panel = face;
  const out = {colors:{keysW:'#f1ece0', keysB:'#121212', ...c, ...colors}, material, texture:{...TEX_DEF, ...texture}};
  if (tex) out._tex = tex;   // a print on trial: its curated settings are filled in by fillPresetPrints()
  return out;
}
const ORIGINAL = preset({wood:'#ad6a33', alu:'#c4c5c3', face:'#2b2d31',
  colors:{legend:'#ebe8e0', knob:'#141414', cap:'#cfd0d0', pointer:'#f2efe6', rockerA:'#86bccb', rockerB:'#ee7a33', wheels:'#e6e0cf', lamp:'#ff3b1f'}});
const PRESETS = [
  {n:'Original 1970', cfg:ORIGINAL},
  // the ones on trial: a material and a print that belong together; the print's own settings fill in once PAT_NEW is loaded
  {n:'Delft', cfg:preset({material:'porcelana', tex:{k:'delft', densidad:70}, wood:'#f1ece0', alu:'#f1ece0', face:'#f1ece0',
    colors:{legend:'#1c2d4a', knob:'#f1ece0', cap:'#1c2d4a', pointer:'#f1ece0', rockerA:'#1c2d4a', rockerB:'#f1ece0', wheels:'#f1ece0', lamp:'#5ec8ff', keysB:'#1c2d4a'}})},
  {n:'Peluche', cfg:preset({material:'pelo', wood:'#e0218a', alu:'#e0218a', face:'#151515',
    colors:{legend:'#f4f1ea', knob:'#151515', cap:'#e0218a', pointer:'#f4f1ea', rockerA:'#e0218a', rockerB:'#f4f1ea', wheels:'#151515', lamp:'#ff4d9a', keysB:'#151515'}})},
  {n:'Calle', cfg:preset({material:'hormigon', tex:{k:'grafiti', sup:'carcasa'}, wood:'#80858b', alu:'#80858b', face:'#151515',
    colors:{legend:'#f4f4f5', knob:'#ffd23f', cap:'#151515', pointer:'#151515', rockerA:'#3bceac', rockerB:'#ff3b6b', wheels:'#ffd23f', lamp:'#3bceac'}})},
  {n:'Oro', cfg:preset({material:'oro', wood:'#e3c77a', alu:'#e3c77a', face:'#151515',
    colors:{legend:'#151515', knob:'#151515', cap:'#e3c77a', pointer:'#151515', rockerA:'#151515', rockerB:'#151515', wheels:'#e3c77a', lamp:'#ffd36b', keysB:'#151515'}})},
  {n:'Yakisugi', cfg:preset({material:'carbonizada', wood:'#5e3a22', alu:'#5e3a22', face:'#5e3a22',
    colors:{legend:'#e9dcc0', knob:'#151515', cap:'#c9b996', pointer:'#151515', rockerA:'#c9b996', rockerB:'#ee7a33', wheels:'#151515', lamp:'#ff5a1f'}})},
  {n:'Supersurface', cfg:preset({material:'porcelana', tex:{k:'reticula', tinta:'#151515'}, wood:'#fbfbf8', alu:'#fbfbf8', face:'#fbfbf8',
    colors:{legend:'#151515', knob:'#151515', cap:'#fbfbf8', pointer:'#151515', rockerA:'#151515', rockerB:'#fbfbf8', wheels:'#151515', lamp:'#ff3b1f', keysB:'#151515'}})},
  {n:'Op art', cfg:preset({material:'porcelana', tex:{k:'opart', tinta:'#151515'}, wood:'#fbfbf8', alu:'#fbfbf8', face:'#151515',
    colors:{legend:'#fbfbf8', knob:'#151515', cap:'#fbfbf8', pointer:'#151515', rockerA:'#151515', rockerB:'#fbfbf8', wheels:'#151515', lamp:'#ff3b1f'}})},
  {n:'Mendini', cfg:preset({material:'porcelana', tex:{k:'puntillismo'}, wood:'#f1ece0', alu:'#f1ece0', face:'#151515',
    colors:{legend:'#f1ece0', knob:'#f1ece0', cap:'#e0a526', pointer:'#151515', rockerA:'#1f5b3a', rockerB:'#c2221f', wheels:'#f1ece0', lamp:'#ffd36b'}})},
  {n:'Dicroico', cfg:preset({material:'dicroico', wood:'#fbfbf8', alu:'#fbfbf8', face:'#151515',
    colors:{legend:'#f4f4f5', knob:'#151515', cap:'#151515', pointer:'#f4f4f5', rockerA:'#151515', rockerB:'#151515', wheels:'#151515', lamp:'#5ec8ff', keysB:'#151515'}})},
  {n:'Acrílico', cfg:preset({material:'acrilico', wood:'#ff5a1f', alu:'#ff5a1f', face:'#ff5a1f',
    colors:{legend:'#ffffff', knob:'#f4f4f1', cap:'#ff5a1f', pointer:'#ffffff', rockerA:'#f4f4f1', rockerB:'#ff5a1f', wheels:'#f4f4f1', lamp:'#ff5a1f'}})},
  {n:'Jardín', cfg:preset({material:'pasto', wood:'#4f8a2b', alu:'#6aa33a', face:'#151515',
    colors:{legend:'#f4f4f1', knob:'#e9e7e1', cap:'#4f8a2b', pointer:'#151515', rockerA:'#e0a526', rockerB:'#e5532c', wheels:'#e9e7e1', lamp:'#ffd36b'}})},
  {n:'Cobre', cfg:preset({material:'cobre', wood:'#ad6a33', alu:'#ad6a33', face:'#ad6a33',
    colors:{legend:'#151515', knob:'#151515', cap:'#151515', pointer:'#f1ece0', rockerA:'#151515', rockerB:'#151515', wheels:'#151515', lamp:'#7dff8a'}})},
  {n:'Cromo', cfg:preset({material:'cromo', wood:'#c4c5c3', alu:'#c4c5c3', face:'#c4c5c3',
    colors:{legend:'#151515', knob:'#151515', cap:'#151515', pointer:'#f4f4f1', rockerA:'#151515', rockerB:'#c2221f', wheels:'#151515', lamp:'#ff3b1f', keysB:'#151515'}})}];
localizeData();

/* ================= helpers ================= */
const HEX = /^#[0-9a-f]{6}$/i;
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const toHex = (r,g,b) => '#' + [r,g,b].map(v => Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix = (a,b,t) => { const A=rgb(a), B=rgb(b); return toHex(...A.map((v,i)=>v+(B[i]-v)*t)); };
const lum = h => { const [r,g,b] = rgb(h).map(v=>v/255); return .2126*r + .7152*g + .0722*b; };
const tint = (h,t) => mix(h,'#ffffff',t);
const contrast = h => lum(h) > .42 ? mix(h,'#000000',.62) : tint(h,.72);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function sanitizeCfg(raw){
  const out = clone(ORIGINAL);
  if (!raw || typeof raw !== 'object') return out;
  const c = raw.colors || {};
  for (const k of ZONE_KEYS) if (typeof c[k] === 'string' && HEX.test(c[k])) out.colors[k] = c[k].toLowerCase();
  // versions saved before material and texture became global (per-part tex/finish objects) open as classic wood
  if (MAT_KEYS.includes(raw.material)) out.material = raw.material;
  else if (raw.material === 'vidrio') out.material = 'acrilico';   // saved before glass became acrylic
  const t = raw.texture;
  if (t && typeof t === 'object'){
    if (PAT_KEYS.includes(t.k)) out.texture.k = t.k;
    // saved before density: spacing was its inverse
    const src = Number.isFinite(t.densidad) || !Number.isFinite(t.separacion) ? t : {...t, densidad: 100 - t.separacion};
    for (const [key, [lo, hi]] of Object.entries(TEX_RANGE)) if (Number.isFinite(src[key])) out.texture[key] = Math.min(hi, Math.max(lo, Math.round(src[key])));
    out.texture.sup = SUPS.includes(t.sup) ? t.sup : FREE_PATTERNS.has(out.texture.k) ? 'todo' : patSup(out.texture.k);
    if (t.tinta === 'auto' || (typeof t.tinta === 'string' && HEX.test(t.tinta))) out.texture.tinta = t.tinta.toLowerCase();
  }
  return out;
}

/* ================= procedural textures ================= */
// procedural maps are 1024 px a side: fine enough that the grain still holds up with the camera close to the case
const TS = 1024;
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function vnoise(px, py, seed){
  const r = rng(seed), g = new Float32Array(px*py);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(TS*TS);
  for (let y = 0; y < TS; y++){
    const fy = y/TS*py, y0 = Math.floor(fy), ty = fy-y0, sy = ty*ty*(3-2*ty), y1 = (y0+1)%py;
    for (let x = 0; x < TS; x++){
      const fx = x/TS*px, x0 = Math.floor(fx), tx = fx-x0, sx = tx*tx*(3-2*tx), x1 = (x0+1)%px;
      const a = g[y0*px+x0], b = g[y0*px+x1], c = g[y1*px+x0], d = g[y1*px+x1];
      out[y*TS+x] = a + (b-a)*sx + (c-a + (d-c-b+a)*sx)*sy;
    }
  }
  return out;
}
function fbm(px, py, oct, seed){
  const out = new Float32Array(TS*TS); let amp = .5, tot = 0;
  for (let o = 0; o < oct; o++){ const n = vnoise(px<<o, py<<o, seed+o*101); for (let i = 0; i < out.length; i++) out[i] += n[i]*amp; tot += amp; amp *= .5; }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
const PAT = {};
function pattern(type){
  if (PAT[type]) return PAT[type];
  const N = TS*TS, F = new Float32Array(N); let A = null, bump = null, altFn = null;
  if (type === 'madera'){
    // a close-grained cabinet hardwood under satin lacquer, as on the instrument: an even colour with fine straight
    // fibres along the grain (x), faint growth rings, a soft cloudy drift, and here and there a hint of curl (light and
    // dark ripples across the grain, about 1.5 cm apart). Everything stays within a few percent, as in the photos.
    const n = fbm(3,20,4,11), fine = vnoise(5,170,5), big = fbm(2,3,2,7), wob = fbm(4,6,3,13), patch = fbm(3,4,2,17);
    for (let i = 0; i < N; i++){
      const v = n[i]*16, fr = v-Math.floor(v), tri = Math.abs(fr-.5)*2, x = (i % TS)/TS;
      const curl = Math.sin(2*Math.PI*(40*x + 3.2*wob[i])) * Math.min(1, Math.max(0, (patch[i] - .42)/.24));
      F[i] = (.93 + .05*(Math.pow(tri,.8) - .5) + .06*(fine[i]-.5) + .08*(big[i]-.5)) * (1 + .025*curl);
    }
  } else if (type === 'cepillado'){
    const s = vnoise(2,420,3), s2 = vnoise(1,150,9), m = fbm(2,2,2,4);
    for (let i = 0; i < N; i++) F[i] = .95 + .24*(s[i]-.5) + .14*(s2[i]-.5) + .1*(m[i]-.5);
  } else if (type === 'marmol'){
    const n = fbm(4,4,5,21), n2 = fbm(3,3,4,57); A = new Float32Array(N); altFn = contrast;
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++){
      const i = y*TS+x, u = x/TS, v = y/TS;
      const s1 = Math.sin(2*Math.PI*(2*u + v + 2.6*n[i])), s2 = Math.sin(2*Math.PI*(u - 2*v + 3.2*n2[i]));
      A[i] = Math.min(1, Math.pow(1-Math.abs(s1),16)*.95 + Math.pow(1-Math.abs(s2),28)*.6 + .12*Math.max(0,n2[i]-.45));
      F[i] = .97 + .1*(n[i]-.5);
    }
  } else if (type === 'metalizado'){
    const r = rng(5), m = fbm(3,3,2,8);
    for (let i = 0; i < N; i++){ const q = r(); F[i] = q < .04 ? 1.75 : q < .08 ? .5 : .92 + .14*(m[i]-.5); }
  } else if (type === 'cuero'){
    const n = fbm(14,14,3,31), m = vnoise(44,44,32); bump = new Float32Array(N);
    for (let i = 0; i < N; i++){ F[i] = .86 + .34*(n[i]-.5) + .18*(m[i]-.5); bump[i] = n[i]*.5 + m[i]*.5; }
  } else if (type === 'carbono'){
    bump = new Float32Array(N); const C = 32*TS/512;
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++){
      const cx = Math.floor(x/C), cy = Math.floor(y/C), h = ((((cx-cy)%4)+4)%4) < 2;
      const s = Math.sin(Math.PI*(h ? (y%C)/C : (x%C)/C)), i = y*TS+x;
      F[i] = .55 + .7*Math.pow(s,.7); bump[i] = s;
    }
  } else if (type === 'oxido'){
    // A: how much rust (blotches that grow from fbm), F: rust tone 0 dark .. 1 bright orange, bump: pitted crust
    const n = fbm(5,5,5,31), m2 = fbm(22,22,3,57), d = vnoise(90,90,5); A = new Float32Array(N); bump = new Float32Array(N);
    for (let i = 0; i < N; i++){
      const a = Math.min(1, Math.max(0, (n[i] + (m2[i] - .5)*.45 - .42)/.16));
      A[i] = a; F[i] = Math.min(1, Math.max(0, .5 + (m2[i] - .5)*1.3 + (d[i] - .5)*.5)); bump[i] = a*(.6 + .4*d[i]);
    }
  } else if (type === 'tela'){
    bump = new Float32Array(N); const n = fbm(32,32,2,41), C = 8*TS/512;
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++){
      const k = (Math.floor(x/C) + Math.floor(y/C)) % 2;
      const s = k ? Math.abs(Math.sin(Math.PI*(y%C)/C)) : Math.abs(Math.sin(Math.PI*(x%C)/C)), i = y*TS+x;
      F[i] = .74 + .32*s + .14*(n[i]-.5); bump[i] = s;
    }
  }
  return PAT[type] = {F, A, bump, altFn};
}
// tileable cellular noise: distance to the nearest and second nearest of g×g jittered points, in cell units
function worley(g, seed){
  const r = rng(seed), P = new Float32Array(g*g*2), F1 = new Float32Array(TS*TS), F2 = new Float32Array(TS*TS);
  for (let i = 0; i < g*g; i++){ P[2*i] = .1 + .8*r(); P[2*i+1] = .1 + .8*r(); }
  for (let y = 0; y < TS; y++){
    const fy = y/TS*g, cy = Math.floor(fy);
    for (let x = 0; x < TS; x++){
      const fx = x/TS*g, cx = Math.floor(fx); let a = 9, b = 9;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++){
        const gx = cx + ox, gy = cy + oy, k = 2*(((gy % g) + g) % g * g + ((gx % g) + g) % g);
        const dx = gx + P[k] - fx, dy = gy + P[k+1] - fy, d = Math.sqrt(dx*dx + dy*dy);
        if (d < a){ b = a; a = d; } else if (d < b) b = d;
      }
      F1[y*TS+x] = a; F2[y*TS+x] = b;
    }
  }
  return {F1, F2};
}
/* surface relief for the mapped finishes, in the same UVs as their color: H is height (0 deep … 1 high),
   R is how much rougher (above .5) or smoother (below) that spot is than the finish */
const SURFP = {};
function surfacePattern(type){
  if (SURFP[type]) return SURFP[type];
  // the materials on trial carry their own roughness map, so their relief only brings height
  if (TRIAL_MAPPED.has(type)) return SURFP[type] = {H: trialFields(type).H, R: new Float32Array(TS*TS).fill(.5)};
  const N = TS*TS, H = new Float32Array(N), R = new Float32Array(N);
  if (type === 'madera'){
    // open-pored hardwood: short dark pores strung along the grain, fibres, and the soft ridges of the growth rings
    const pores = vnoise(46, 380, 201), pores2 = vnoise(90, 520, 207), fib = vnoise(5, 460, 202), ring = fbm(2, 18, 3, 203);
    for (let i = 0; i < N; i++){
      const p = Math.min(1, Math.max(0, (pores[i] - .66)/.2)) + .6*Math.min(1, Math.max(0, (pores2[i] - .74)/.16));
      H[i] = Math.max(0, .7 + .18*(ring[i] - .5) + .14*(fib[i] - .5) - .55*Math.min(1, p));
      R[i] = .45 + .45*Math.min(1, p) + .1*(fib[i] - .5);
    }
  } else if (type === 'cepillado'){
    // brushed aluminium: hair-fine streaks, a few deeper scratches, and the gloss changing streak by streak
    const s1 = vnoise(3, 700, 211), s2 = vnoise(1, 240, 212), s3 = vnoise(2, 90, 213), sc = vnoise(14, 1000, 214);
    for (let i = 0; i < N; i++){
      const scratch = Math.max(0, (sc[i] - .82)/.18);
      H[i] = .55 + .3*(s1[i] - .5) + .22*(s2[i] - .5) + .12*(s3[i] - .5) - .35*scratch;
      R[i] = .5 + .45*(s1[i] - .5) + .3*(s2[i] - .5) + .2*scratch;
    }
  } else if (type === 'cuero'){
    // pebbled leather grain: domed cells split by fine creases, pores in the valleys
    const {F1, F2} = worley(78, 221), n = fbm(24, 24, 3, 222), pin = vnoise(300, 300, 223);
    for (let i = 0; i < N; i++){
      const edge = Math.min(1, (F2[i] - F1[i])/.22), dome = Math.sqrt(edge);
      H[i] = .2 + .6*dome + .15*(n[i] - .5) - .1*Math.max(0, (pin[i] - .8)/.2);
      R[i] = .62 - .22*dome + .1*(n[i] - .5);
    }
  } else if (type === 'oxido'){
    // the crust stands proud of the paint and is pitted; the bare paint stays flat
    const P = pattern('oxido'), pit = vnoise(160, 160, 231), grit = fbm(60, 60, 3, 232);
    for (let i = 0; i < N; i++){
      const a = P.A[i];
      H[i] = .3 + .45*a*(.6 + .4*grit[i]) - .25*a*Math.max(0, (pit[i] - .72)/.28);
      R[i] = .5;
    }
  }
  return SURFP[type] = {H, R};
}
/* micro detail shared by every finish, projected from three sides at a few centimetres a tile:
   R  grain    isotropic, many octaves (orange peel, polish waves, moss, soil)
   G  streaks  hair-fine lines along one axis (brushing, polishing marks)
   B  domes    small round bumps (moulded plastic grain, leather pebbles, velvet tufts)
   A  creases  sharp folds at several sizes (crinkled foil, rust scale) */
let DETAIL = null;
function detailData(){ return DETAIL || (DETAIL = detailCompute()); }
function detailCompute(){
  const N = TS*TS, d = new Uint8Array(N*4);
  const grain = fbm(16, 16, 6, 301), s1 = vnoise(3, 640, 302), s2 = vnoise(1, 220, 303), s3 = vnoise(9, 1000, 304);
  const {F1} = worley(56, 305), dn = vnoise(40, 40, 306);
  const c1 = vnoise(6, 6, 307), c2 = vnoise(13, 13, 308), c3 = vnoise(29, 29, 309);
  for (let i = 0, j = 0; i < N; i++, j += 4){
    const dome = Math.max(0, 1 - F1[i]/.62);
    const crease = (Math.abs(2*c1[i] - 1)*.5 + Math.abs(2*c2[i] - 1)*.32 + Math.abs(2*c3[i] - 1)*.18);
    d[j]   = 255*grain[i];
    d[j+1] = 255*Math.min(1, Math.max(0, .5 + .5*(s1[i] - .5) + .35*(s2[i] - .5) + .3*(s3[i] - .5)));
    d[j+2] = 255*Math.min(1, dome*dome*(3 - 2*dome)*(.75 + .25*dn[i]));
    d[j+3] = 255*Math.pow(crease, .7);
  }
  return d;
}
/* the micro-detail map is a tenth of a second of maths (several on a phone): a worker works it out while the model
   downloads, so the main thread stays free for the opening title. Same functions and seeds, so the same map; if the
   worker can't run or takes over 3 s, detailData() works it out here as before */
const detailReady = new Promise(done => {
  let w = null, url = null;
  const finish = d => { if (d && !DETAIL) DETAIL = d; if (w) w.terminate(); if (url) URL.revokeObjectURL(url); w = url = null; done(); };
  try {
    const src = `const TS = ${TS};\n${[rng, vnoise, fbm, worley, detailCompute].join('\n')}\nconst d = detailCompute(); postMessage(d, [d.buffer]);`;
    url = URL.createObjectURL(new Blob([src], {type: 'text/javascript'}));
    w = new Worker(url);
    w.onmessage = ev => finish(ev.data instanceof Uint8Array && ev.data.length === TS*TS*4 ? ev.data : null);
    w.onerror = () => finish(null);
    setTimeout(() => finish(null), 3000);
  } catch { finish(null); }
});
function drawTerrazzo(c, hex){
  c.fillStyle = hex; c.fillRect(0,0,TS,TS);
  const r = rng(77), cols = [contrast(hex), '#c9542d', mix(hex,'#7d8a86',.6), tint(hex,.35)], wts = [.4,.18,.27,.15];
  for (let i = 0; i < 480; i++){
    const x = r()*TS, y = r()*TS, rad = 3 + Math.pow(r(),2)*15, n = 5 + Math.floor(r()*3), rot = r()*6.283;
    let p = r(), ci = 0; while (ci < 3 && p > wts[ci]){ p -= wts[ci]; ci++; }
    const pts = []; for (let k = 0; k < n; k++){ const a = rot + k/n*6.283, rr = rad*(.6 + r()*.5); pts.push([Math.cos(a)*rr, Math.sin(a)*rr]); }
    c.fillStyle = cols[ci];
    for (const ox of [-TS,0,TS]) for (const oy of [-TS,0,TS]){
      const cx = x+ox, cy = y+oy; if (cx < -24 || cx > TS+24 || cy < -24 || cy > TS+24) continue;
      c.beginPath(); pts.forEach(([px,py],k) => k ? c.lineTo(cx+px,cy+py) : c.moveTo(cx+px,cy+py)); c.closePath(); c.fill();
    }
  }
}
function makeTexCanvas(type, hex){
  const cv = document.createElement('canvas'); cv.width = cv.height = TS;
  const c = cv.getContext('2d');
  if (TRIAL_MAPPED.has(type)){ trialColor(c, type, hex); return cv; }
  if (type === 'liso'){ c.fillStyle = hex; c.fillRect(0,0,TS,TS); return cv; }
  if (type === 'terrazo'){ drawTerrazzo(c, hex); return cv; }
  if (type === 'oxido'){
    // the part's paint survives in patches; elsewhere a rust crust running from dark brown to bright orange
    const P = pattern('oxido'), img = c.createImageData(TS, TS), d = img.data, [r, g, b] = rgb(mix(hex, '#000000', .12));
    const R1 = rgb('#341a0c'), R2 = rgb('#8a3f17'), R3 = rgb('#cc7432');
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){
      const t = P.F[i], a = P.A[i], lo = t < .5 ? R1 : R2, hi = t < .5 ? R2 : R3, k = t < .5 ? t*2 : (t - .5)*2;
      d[j] = r + (lo[0] + (hi[0] - lo[0])*k - r)*a; d[j+1] = g + (lo[1] + (hi[1] - lo[1])*k - g)*a; d[j+2] = b + (lo[2] + (hi[2] - lo[2])*k - b)*a; d[j+3] = 255;
    }
    c.putImageData(img, 0, 0); return cv;
  }
  const P = pattern(type), img = c.createImageData(TS,TS), d = img.data;
  const [r,g,b] = rgb(hex), alt = P.A ? rgb(P.altFn(hex)) : null;
  for (let i = 0, j = 0; i < TS*TS; i++, j += 4){
    const f = P.F[i]; let R, G, B;
    if (f <= 1){ R = r*f; G = g*f; B = b*f; } else { const t = Math.min(1, f-1); R = r+(255-r)*t; G = g+(255-g)*t; B = b+(255-b)*t; }
    if (alt){ const a = P.A[i]; R += (alt[0]-R)*a; G += (alt[1]-G)*a; B += (alt[2]-B)*a; }
    d[j] = R; d[j+1] = G; d[j+2] = B; d[j+3] = 255;
  }
  c.putImageData(img,0,0);
  return cv;
}

/* ================= the materials on trial: their surfaces =================
   Gold leaf, charred wood, raw concrete and weathered copper are drawn tile by tile (1024 px): a set of fields
   computed once (height, roughness, metalness and whatever the color depends on) and a cheap color pass on top, so
   changing a part's color doesn't recompute the noise. Height goes through surfacePattern (relief in cm, SURF_REL),
   roughness and metalness through an ORM map (trialORM). */
const TRIAL_MAPPED = new Set(['panoro', 'carbonizada', 'hormigon', 'cobre']);
const TRIAL_3D_KEYS = new Set(['panoro', 'cromo', 'carbonizada', 'pelo', 'dicroico', 'porcelana', 'hormigon', 'cobre']);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };
// tileable cellular noise on a gx × gy grid (cells come out longer along the axis with fewer of them); wx, wy warp it
function worleyXY(gx, gy, seed, wx, wy, amp = 0){
  const r = rng(seed), P = new Float32Array(gx*gy*2), F1 = new Float32Array(TS*TS), F2 = new Float32Array(TS*TS);
  for (let i = 0; i < gx*gy; i++){ P[2*i] = .1 + .8*r(); P[2*i+1] = .1 + .8*r(); }
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++){
    const i = y*TS + x, fx = x/TS*gx + (wx ? (wx[i] - .5)*amp : 0), fy = y/TS*gy + (wy ? (wy[i] - .5)*amp : 0);
    const cx = Math.floor(fx), cy = Math.floor(fy); let a = 9, b = 9;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++){
      const gxx = cx + ox, gyy = cy + oy, k = (((gyy % gy) + gy) % gy)*gx + (((gxx % gx) + gx) % gx);
      const dx = gxx + P[2*k] - fx, dy = gyy + P[2*k+1] - fy, d = Math.sqrt(dx*dx + dy*dy);
      if (d < a){ b = a; a = d; } else if (d < b) b = d;
    }
    F1[i] = a; F2[i] = b;
  }
  return {F1, F2};
}
const TRIALF = {}, trialAsk = {}, trialSettled = new Set();
// the same fields from a worker (see traceInWorker); a sphere in the Material panel waits for its own
function trialFieldsAsync(type){
  return trialAsk[type] || (trialAsk[type] = (TRIALF[type] ? Promise.resolve(null)
    : traceInWorker(`const TS = ${TS};\nconst sstep = ${sstep};\nconst TRIALF = {};\n${[rng, vnoise, fbm, worley, worleyXY, trialFields].join('\n')}\nconst out = trialFields(${JSON.stringify(type)});`,
        f => f && f.H instanceof Float32Array && f.H.length === TS*TS && f.a.length === TS*TS))
    .then(f => { if (f && !TRIALF[type]) TRIALF[type] = f; trialSettled.add(type); }));
}
const trialWaits = m => TRIAL_MAPPED.has(m) && !TRIALF[m] && !trialSettled.has(m);
function trialFields(type){
  if (TRIALF[type]) return TRIALF[type];
  const N = TS*TS, f = {H:new Float32Array(N), R:new Float32Array(N), M:new Float32Array(N), a:new Float32Array(N), b:new Float32Array(N), c:new Float32Array(N), d:new Float32Array(N)};
  if (type === 'panoro'){
    /* gold leaf: 8 cm leaves laid by hand in staggered rows, each one lapping over the last by a few millimetres, with
       torn edges, crinkles that run their own way leaf by leaf (more toward the edges), a few hairline cracks and,
       where two leaves didn't quite meet, the bole (the colored ground under the gilding: the part's color) showing.
       a: the leaf's hue (deep yellow .. warm gold), b: its brightness, c: how much bole shows, d: lapped edge */
    const L = 5, C = TS/L, r = rng(808), lv = [];
    for (let j = 0; j < L; j++){
      const off = r()*C;
      for (let i = 0; i < L; i++) lv.push({x: off + (i + .5)*C + (r() - .5)*C*.05, y: (j + .5)*C + (r() - .5)*C*.07, a: (r() - .5)*.05,
        hx: C*(.512 + r()*.026), hy: C*(.512 + r()*.026), hue: r(), lit: r(), dir: r()*Math.PI, crum: r()});
    }
    const e1 = fbm(56, 56, 3, 811), e2 = fbm(56, 56, 3, 812);
    const wa = vnoise(12, 96, 813), wb = vnoise(96, 12, 814), wc = fbm(34, 34, 3, 815), wd = fbm(120, 120, 2, 816), we = vnoise(50, 50, 818);
    const {F1: k1, F2: k2} = worley(26, 817);
    for (let y = 0; y < TS; y++){
      const row = Math.floor(y/C);
      for (let x = 0; x < TS; x++){
        const i = y*TS + x; let top = null, topD = 0, topR = -1, n = 0;
        for (let dj = -1; dj <= 1; dj++){
          const j = (((row + dj) % L) + L) % L;
          for (let ii = 0; ii < L; ii++){
            const l = lv[j*L + ii];
            let dx = x - l.x, dy = y - l.y; dx -= TS*Math.round(dx/TS); dy -= TS*Math.round(dy/TS);
            if (Math.abs(dx) > C*.85 || Math.abs(dy) > C*.85) continue;
            const ca = Math.cos(l.a), sa = Math.sin(l.a), lx = dx*ca + dy*sa, ly = dy*ca - dx*sa;
            const d = Math.min(l.hx + (e1[i] - .5)*C*.06 - Math.abs(lx), l.hy + (e2[i] - .5)*C*.06 - Math.abs(ly));
            if (d <= 0) continue;
            n++;
            const rank = (dj + 1)*L + ii;   // rows go down one after the other, each leaf laid over the one before
            if (rank > topR){ top = l; topD = d; topR = rank; }
          }
        }
        if (!top){ f.H[i] = .12; f.R[i] = .8; f.M[i] = 0; f.c[i] = 1; continue; }
        const cd = Math.cos(top.dir), sd = Math.sin(top.dir);
        const ridge = 1 - Math.abs(2*(wa[i]*cd*cd + wb[i]*sd*sd) - 1), crum = 1 - Math.abs(2*wc[i] - 1);
        const edge = Math.exp(-topD/(C*.035));
        const crinkle = Math.min(1, (.3 + .7*top.crum)*(.6*ridge*ridge + .32*crum) + .45*edge*crum);
        // a few short tears where the leaf was crumpled most, not a crackle all over
        const crack = sstep(.028, 0, k2[i] - k1[i])*sstep(.68, .95, top.crum)*sstep(.55, .78, wc[i]);
        const lap = n > 1 ? Math.exp(-topD/2.4) : 0;
        f.a[i] = top.hue; f.b[i] = top.lit + .25*(we[i] - .5); f.c[i] = crack*.9; f.d[i] = lap;
        f.H[i] = .48 + .34*crinkle + .08*(wd[i] - .5) + .26*lap - .3*crack;
        f.R[i] = .13 + .06*top.crum + .2*crinkle + .08*lap + .5*crack;
        f.M[i] = 1 - .95*crack;
      }
    }
  } else if (type === 'carbonizada'){
    /* charred wood, all black: the charcoal skin split into irregular cells as it shrank, a few centimetres across
       and longer along the grain, with stretches where the big cracks never opened and only a fine crazing runs,
       the crowns gently pillowed and the grain still faintly there under the char. Dark charcoal on the crowns,
       dead black down in the cracks.
       a: crown (0 crack .. 1 top of a cell), c: cracks */
    const n = fbm(2, 14, 4, 521), wob = fbm(2, 9, 3, 522), fib = vnoise(5, 460, 525), fib2 = vnoise(3, 180, 526);
    const grit = fbm(48, 48, 3, 529), wx = fbm(6, 6, 3, 540), wy = fbm(6, 6, 3, 541);
    const {F1: a1, F2: a2} = worleyXY(14, 24, 542, wx, wy, 1.7);
    const {F1: b1, F2: b2} = worleyXY(38, 60, 543, wy, wx, 1.9);
    const keep = fbm(9, 9, 2, 544), keep2 = fbm(20, 20, 2, 545);
    for (let i = 0; i < N; i++){
      const ring = n[i]*9 + .25*wob[i], rf = ring - Math.floor(ring), ridge = sstep(.5, .86, rf)*(1 - sstep(.92, .995, rf)), fibre = .6*fib[i] + .4*fib2[i];
      const dA = a2[i] - a1[i], dB = b2[i] - b1[i], on = sstep(.34, .5, keep[i]);
      const big = (1 - sstep(.01, .045 + .045*keep[i], dA))*on, fine = (1 - sstep(.003, .028, dB))*sstep(.42, .6, keep2[i]);
      const dome = 1 - on + on*Math.pow(sstep(0, .24, dA), .6), crest = dome*(1 - big)*(1 - .6*fine);
      f.a[i] = crest; f.c[i] = Math.max(big, .6*fine);
      f.H[i] = .25 + .12*ridge + .06*(fibre - .5) + .25*dome*(1 - big) - .15*fine;
      f.R[i] = .95 - .25*crest + .06*(grit[i] - .5); f.M[i] = .3*crest;
    }
  } else if (type === 'hormigon'){
    /* board-formed concrete: the imprint of the planks (a slight step plank to plank, a fine fin where two met, the
       faint grain of the wood), air holes from a few millimetres down to pinpricks, sand and aggregate, and the tone
       drifting in clouds and plank by plank where the forms drank the water differently.
       a: tone (around 1), b: warm drift, c: air holes */
    const B = 6, mott = fbm(4, 4, 4, 601), mid = fbm(14, 14, 3, 602), sp = vnoise(380, 380, 603), sp2 = vnoise(700, 700, 604);
    const wg = vnoise(6, 150, 605), wg2 = vnoise(3, 280, 606), jn = vnoise(48, 6, 607), warm = fbm(3, 3, 2, 608);
    const r = rng(609), plank = Array.from({length: B}, () => ({t: (r() - .5)*.09, h: (r() - .5)*.06, s: Math.floor(r()*TS)}));
    for (let k = 0; k < 950; k++){
      const x0 = r()*TS, y0 = r()*TS, rad = .8 + Math.pow(r(), 5)*6.5, depth = .4 + .5*r();
      for (let yy = Math.floor(y0 - rad - 1); yy <= y0 + rad + 1; yy++) for (let xx = Math.floor(x0 - rad - 1); xx <= x0 + rad + 1; xx++){
        const dd = Math.hypot(xx + .5 - x0, yy + .5 - y0); if (dd > rad + .8) continue;
        const i = (((yy % TS) + TS) % TS)*TS + (((xx % TS) + TS) % TS);
        f.c[i] = Math.max(f.c[i], depth*sstep(rad + .8, rad - .7, dd));
      }
    }
    for (let y = 0; y < TS; y++){
      const py = y/TS*B, b = Math.floor(py), fy = py - b, P = plank[b], toJoint = Math.min(fy, 1 - fy)*TS/B;
      for (let x = 0; x < TS; x++){
        const i = y*TS + x, gi = y*TS + (x + P.s) % TS, gr = .6*wg[gi] + .4*wg2[gi];
        const fin = Math.exp(-toJoint/1.4)*(.5 + .5*jn[i]), hole = f.c[i];
        f.H[i] = .6 + P.h + .06*(mid[i] - .5) + .04*(gr - .5) + .14*fin*(jn[i] > .42 ? 1 : -.6) + .06*(sp[i] - .5) - .55*hole;
        f.a[i] = 1 + .13*(mott[i] - .5) + .07*(mid[i] - .5) + P.t + .08*(sp[i] - .5) + (sp2[i] > .985 ? .1 : sp2[i] < .018 ? -.1 : 0)
          + .05*(gr - .5) - .07*fin - .3*hole;
        f.b[i] = warm[i];
        f.R[i] = .9 + .06*(sp[i] - .5) + .08*hole; f.M[i] = 0;
      }
    }
  } else if (type === 'cobre'){
    /* an artist's patina on copper, the kind worked with the torch and the brush: verdigris blooming in swirling,
       rounded islands (bright turquoise at the rim, deepening to blue-green in the middle, with pale mineral flowers
       crusting on it and a fine dark line where it meets the metal), and around every island a halo where the heat
       tinted the bare copper through gold, rose, violet and blue before it went back to polished copper. Here and
       there the colour has run down in faint streaks.
       a: how far into the patina (0 bare .. 1 island centre), b: patina, c: mineral crust, d: hue drift, e: heat halo */
    const w1 = fbm(4, 4, 3, 711), w2 = fbm(4, 4, 3, 712), base = fbm(6, 6, 5, 701), fine = fbm(70, 70, 3, 707), st = vnoise(34, 3, 706), hu = fbm(4, 4, 3, 705);
    const {F1} = worley(90, 713), bloom = fbm(18, 18, 3, 714);
    f.e = new Float32Array(N);
    // swirl the islands: read the base noise through a slow warp
    const at = (A, x, y) => { x = ((x % TS) + TS) % TS; y = ((y % TS) + TS) % TS; const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0, x1 = (x0 + 1) % TS, y1 = (y0 + 1) % TS;
      return (A[y0*TS + x0]*(1 - tx) + A[y0*TS + x1]*tx)*(1 - ty) + (A[y1*TS + x0]*(1 - tx) + A[y1*TS + x1]*tx)*ty; };
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++){
      const i = y*TS + x, v = at(base, x + 150*(w1[i] - .5), y + 150*(w2[i] - .5)) + .05*(st[i] - .5) + .03*(fine[i] - .5);
      const pat = sstep(.54, .565, v), into = sstep(.56, .7, v);
      const halo = sstep(.47, .545, v)*(1 - pat);                       // 0 far out on the copper .. 1 at the patina's edge
      const rim = sstep(.012, 0, Math.abs(v - .552))*pat;              // the dark line at the edge
      const crust = pat*sstep(.12, .04, F1[i])*sstep(.45, .65, bloom[i]);
      f.a[i] = into; f.b[i] = pat*(1 - .7*rim); f.c[i] = crust; f.d[i] = hu[i]; f.e[i] = halo;
      f.H[i] = .34 + .14*pat + .28*crust + .05*(fine[i] - .5) - .06*rim;
      f.R[i] = (1 - pat)*(.22 + .12*halo + .06*(fine[i] - .5)) + pat*(.62 + .3*crust);
      f.M[i] = 1 - pat;
    }
  }
  return TRIALF[type] = f;
}
// the color pass of each one, over the part's color where it shows (the bole under the gold, the wood in the char,
// the cement's own tint); copper is copper whatever the part
function trialColor(c, type, hex){
  const f = trialFields(type), img = c.createImageData(TS, TS), d = img.data, N = TS*TS;
  const put = (j, r, g, b) => { d[j] = r; d[j+1] = g; d[j+2] = b; d[j+3] = 255; };
  if (type === 'panoro'){
    const G1 = rgb('#f9d76e'), G2 = rgb('#dc9f45'), bole = rgb(mix(hex, '#3a160c', .3));
    for (let i = 0, j = 0; i < N; i++, j += 4){
      const k = f.a[i], l = .9 + .16*f.b[i] + .05*(f.H[i] - .5), lap = f.d[i], gap = f.c[i];
      const R = (G1[0] + (G2[0] - G1[0])*k)*l*(1 + .03*lap), G = (G1[1] + (G2[1] - G1[1])*k)*l, B = (G1[2] + (G2[2] - G1[2])*k)*l*(1 - .08*lap);
      put(j, R + (bole[0] - R)*gap, G + (bole[1] - G)*gap, B + (bole[2] - B)*gap);
    }
  } else if (type === 'carbonizada'){
    // black throughout: dead black in the cracks, dark charcoal on the crowns of the cells
    const deep = rgb('#050404'), low = rgb('#151311'), top = rgb('#4a4743');
    for (let i = 0, j = 0; i < N; i++, j += 4){
      const t = f.a[i], e = Math.min(1, t*1.4), s = t*t*.8;
      let R = deep[0] + (low[0] - deep[0])*e, G = deep[1] + (low[1] - deep[1])*e, B = deep[2] + (low[2] - deep[2])*e;
      R += (top[0] - R)*s; G += (top[1] - G)*s; B += (top[2] - B)*s;
      put(j, R, G, B);
    }
  } else if (type === 'hormigon'){
    const base = rgb(mix('#a39e96', hex, .2));
    for (let i = 0, j = 0; i < N; i++, j += 4){
      const l = f.a[i], w = (f.b[i] - .5)*2;
      put(j, base[0]*l + 5*w, base[1]*l + 2*w, base[2]*l - 5*w);
    }
  } else if (type === 'cobre'){
    // polished copper; the heat halo through gold, rose, violet and blue; the patina turquoise at the rim to deep
    // blue-green inside, with pale mineral flowers and a dark line where it meets the metal
    const C1 = rgb('#eda27a'), C2 = rgb('#c4703f'), HEAT = ['#e9a46a', '#e7b34c', '#d9746a', '#b0408f', '#6a4bb4', '#3a62c0'].map(rgb);
    const P1 = rgb('#6fe0c8'), P2 = rgb('#24ad9e'), P3 = rgb('#17707f'), CR = rgb('#d4f5e8'), RIM = rgb('#123c3e');
    for (let i = 0, j = 0; i < N; i++, j += 4){
      const h = f.d[i], g = f.b[i], into = f.a[i], cr = f.c[i], heat = f.e[i];
      let R = C1[0] + (C2[0] - C1[0])*h, G = C1[1] + (C2[1] - C1[1])*h, B = C1[2] + (C2[2] - C1[2])*h;
      if (heat > 0){
        const t = Math.min(.999, heat)*(HEAT.length - 1), k = Math.floor(t), u = t - k, A = HEAT[k], Z = HEAT[k + 1], w = Math.min(1, heat*1.3)*.8;
        R += (A[0] + (Z[0] - A[0])*u - R)*w; G += (A[1] + (Z[1] - A[1])*u - G)*w; B += (A[2] + (Z[2] - A[2])*u - B)*w;
      }
      const t2 = Math.min(1, into*1.15), lo = t2 < .5 ? P1 : P2, hi = t2 < .5 ? P2 : P3, k2 = t2 < .5 ? t2*2 : (t2 - .5)*2;
      let pr = lo[0] + (hi[0] - lo[0])*k2, pg = lo[1] + (hi[1] - lo[1])*k2, pb = lo[2] + (hi[2] - lo[2])*k2;
      pr += (CR[0] - pr)*cr; pg += (CR[1] - pg)*cr; pb += (CR[2] - pb)*cr;
      R += (pr - R)*g; G += (pg - G)*g; B += (pb - B)*g;
      const dk = g > 0 && into < .02 ? .55 : 0;   // the edge line, where the patina is thinnest
      put(j, R + (RIM[0] - R)*dk*g, G + (RIM[1] - G)*dk*g, B + (RIM[2] - B)*dk*g);
    }
  }
  c.putImageData(img, 0, 0);
}

/* ================= preview spheres for the material and texture pickers ================= */
const METAL_TONE = {acero:'#c9ccd1', oro:'#d9a74a'};
// grass keeps a living green and only leans toward the part's color
const grassTone = col => mix('#5d9b32', col, .3);
// plush takes the part's color as it is (it is dyed)
const furTone = col => col;
const metalTone = (mat, col) => mix(METAL_TONE[mat], col, mat === 'oro' ? .3 : .4);
const rgba = (hex, a) => { const [r,g,b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
function sphereShade(c, s){
  const r = s/2, g = c.createRadialGradient(r*.72, r*.62, r*.08, r, r, r*1.02);
  g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
  c.fillStyle = g; c.fillRect(0, 0, s, s);
}
function sphereGloss(c, s, fin){
  const r = s/2;
  if (fin === 'mate'){
    const rnd = rng(9); c.fillStyle = 'rgba(255,255,255,.07)';
    for (let i = 0; i < s*s/10; i++) c.fillRect(rnd()*s, rnd()*s, 1, 1);
    c.fillStyle = 'rgba(0,0,0,.08)';
    for (let i = 0; i < s*s/10; i++) c.fillRect(rnd()*s, rnd()*s, 1, 1);
    return;
  }
  if (fin === 'satinado'){
    const g = c.createRadialGradient(r*.68, r*.56, 0, r*.68, r*.56, r*.62);
    g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, s, s); return;
  }
  // brillante: hot spot, window reflection and a rim light
  let g = c.createRadialGradient(r*.66, r*.54, 0, r*.66, r*.54, r*.5);
  g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, s, s);
  c.save(); c.translate(r*.62, r*.5); c.rotate(-.5); c.fillStyle = 'rgba(255,255,255,.92)';
  c.beginPath(); c.ellipse(0, 0, r*.2, r*.11, 0, 0, Math.PI*2); c.fill(); c.restore();
  g = c.createLinearGradient(0, s*.7, 0, s);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.22)');
  c.fillStyle = g; c.fillRect(0, 0, s, s);
}
// each material brings its own surface, so the preview sphere uses it too
const MAT_GLOSS = {madera:'satinado', acero:'satinado', oro:'brillante', acrilico:'brillante', plastico:'satinado', pasto:'mate', terciopelo:'mate', holografico:'brillante', iridiscente:'brillante', goma:'mate', oxido:'mate',
  panoro:'brillante', cromo:'brillante', carbonizada:'satinado', pelo:'mate', dicroico:'brillante', porcelana:'brillante', hormigon:'mate', cobre:'satinado'};
// a studio reflected in a ball: bright softbox sky, dark horizon, warm floor (for the metals)
function sphereMirror(c, s, a = 1){
  const g = c.createLinearGradient(0, 0, s*.22, s);
  g.addColorStop(0, `rgba(255,255,255,${.75*a})`); g.addColorStop(.36, `rgba(255,255,255,${.12*a})`); g.addColorStop(.48, `rgba(0,0,0,${.62*a})`);
  g.addColorStop(.6, `rgba(0,0,0,${.22*a})`); g.addColorStop(.86, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(255,255,255,${.3*a})`);
  c.fillStyle = g; c.fillRect(0, 0, s, s);
}
// the preview spheres of the materials on trial
function trialSphere(c, s, mat, col){
  const r = s/2;
  if (TRIAL_MAPPED.has(mat)){
    const crop = {panoro:.36, carbonizada:.5, hormigon:.3, cobre:.5}[mat];
    c.drawImage(makeTexCanvas(mat, col), 0, 0, TS*crop, TS*crop, 0, 0, s, s);
    if (mat === 'panoro' || mat === 'cobre'){ c.globalCompositeOperation = 'overlay'; sphereMirror(c, s, mat === 'panoro' ? 1 : .7); c.globalCompositeOperation = 'source-over'; }
    sphereShade(c, s);
    if (mat === 'carbonizada'){
      // the graphite sheen rides on the crowns of the scales
      const g = c.createRadialGradient(r*.7, r*.55, 0, r*.7, r*.55, r*.75);
      g.addColorStop(0, 'rgba(210,215,225,.28)'); g.addColorStop(1, 'rgba(210,215,225,0)');
      c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, s, s); c.globalCompositeOperation = 'source-over';
    }
  } else if (mat === 'cromo'){
    const g = c.createLinearGradient(0, 0, s*.22, s);
    [['#ffffff', 0], ['#dfe5ec', .2], ['#9aa6b2', .4], ['#1d2127', .5], ['#3a3f45', .58], ['#8d8780', .75], ['#d9d4cc', .92], ['#ffffff', 1]].forEach(([h, k]) => g.addColorStop(k, h));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.fillStyle = 'rgba(20,22,26,.75)'; c.fillRect(s*.08, s*.47, s*.1, s*.06); c.fillRect(s*.7, s*.46, s*.16, s*.05);
    c.fillStyle = tint(mix('#f2f3f5', col, .08), 0); c.globalAlpha = .08; c.fillRect(0, 0, s, s); c.globalAlpha = 1;
    sphereShade(c, s);
  } else if (mat === 'porcelana'){
    // a glazed body: soft round shading, deeper color where the glaze pools at the rim, a sharp window reflection
    c.fillStyle = col; c.fillRect(0, 0, s, s);
    let g = c.createRadialGradient(r*.75, r*.65, r*.1, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(mix(col, '#0a1830', .45), .55));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.save(); c.translate(r*.68, r*.52); c.rotate(-.5); c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillRect(-r*.16, -r*.1, r*.13, r*.2); c.fillRect(r*.02, -r*.1, r*.13, r*.2); c.restore();
  } else if (mat === 'dicroico'){
    // glass: what is behind it shows through, washed in one color, while the coating flashes the others
    const n = 6, q = s/n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ c.fillStyle = (i + j) % 2 ? '#c9cbd2' : '#f3f3f5'; c.fillRect(i*q, j*q, q, q); }
    const g = c.createConicGradient ? c.createConicGradient(.8, r*.85, r*.8) : c.createLinearGradient(0, 0, s, s);
    ['#ff3fb4','#7a5cff','#22d3ee','#3cf29a','#ffe14a','#ff7a3d','#ff3fb4'].forEach((h, i, a) => g.addColorStop(i/(a.length - 1), h));
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = .8; c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .45;
    const g2 = c.createRadialGradient(r, r, r*.55, r, r, r);
    g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, '#4ff0ff'); c.fillStyle = g2; c.fillRect(0, 0, s, s);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
} else if (mat === 'pelo'){
  // a plush ball: soft and fuzzy all over, dark between the tufts, light on their tips, a fuzzy glow at the rim
  const tone = furTone(col), rnd = rng(17);
  c.fillStyle = mix(tone, '#000000', .45); c.fillRect(0, 0, s, s);
  c.lineCap = 'round';
  for (let i = 0; i < s*26; i++){
    const a = rnd()*Math.PI*2, rr = r*Math.sqrt(rnd()), x = r + Math.cos(a)*rr, y = r + Math.sin(a)*rr;
    const out = Math.atan2(y - r, x - r) + (rnd() - .5)*1.6, len = s*(.012 + .02*rnd());
    const lit = Math.max(0, 1 - Math.hypot(x - r*.72, y - r*.62)/(r*1.5)), rim = Math.pow(rr/r, 4);
    c.strokeStyle = rgba(mix(mix(tone, '#000000', .35), tint(tone, .4), Math.min(1, .25 + .6*lit + .5*rim)), .5 + .4*rnd());
    c.lineWidth = Math.max(.7, s*(.005 + .004*rnd()));
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(out)*len, y + Math.sin(out)*len); c.stroke();
  }
  sphereShade(c, s);
  }
}
function drawSphere(cv, mat, col){
  const fin = MAT_GLOSS[mat] || 'satinado';
  const s = cv.width, r = s/2, c = cv.getContext('2d');
  c.clearRect(0, 0, s, s); c.save();
  c.beginPath(); c.arc(r, r, r, 0, Math.PI*2); c.clip();
  if (TRIAL_3D_KEYS.has(mat)) trialSphere(c, s, mat, col);
  else if (mat === 'madera'){
    c.drawImage(makeTexCanvas('madera', col), 0, 0, TS*.5, TS*.5, 0, 0, s, s);
    sphereShade(c, s);
  } else if (mat === 'acero' || mat === 'oro'){
    // a mirror-like ball: bright sky, dark horizon band, warm floor
    const tone = metalTone(mat, col), g = c.createLinearGradient(0, 0, s*.25, s);
    g.addColorStop(0, tint(tone, .85)); g.addColorStop(.38, tint(tone, .2)); g.addColorStop(.5, mix(tone, '#000000', .62));
    g.addColorStop(.6, mix(tone, '#000000', .25)); g.addColorStop(.85, tone); g.addColorStop(1, tint(tone, .45));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    sphereShade(c, s);
  } else if (mat === 'terciopelo'){
    // velvet: deep in the middle, light caught along the rim
    c.fillStyle = mix(col, '#000000', .25); c.fillRect(0, 0, s, s);
    const g = c.createRadialGradient(r, r, r*.35, r, r, r);
    g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(tint(col, .55), .85));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    const rnd = rng(3); c.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < s*s/8; i++) c.fillRect(rnd()*s, rnd()*s, 1, 1);
    // the pile: short fibres standing out of the rim, catching the light
    c.lineWidth = Math.max(.6, s*.006); c.lineCap = 'round';
    for (let i = 0; i < s*5; i++){
      const a = rnd()*Math.PI*2, r0 = r*(.9 + .08*rnd()), l = r*(.04 + .06*rnd()), w = a + (rnd() - .5)*.6;
      c.strokeStyle = rgba(tint(col, .35 + .3*rnd()), .35 + .4*rnd());
      c.beginPath(); c.moveTo(r + Math.cos(a)*r0, r + Math.sin(a)*r0); c.lineTo(r + Math.cos(w)*(r0 + l), r + Math.sin(w)*(r0 + l)); c.stroke();
    }
  } else if (mat === 'iridiscente'){
    // beetle shell / oil sheen: the part's color at the center, sliding to teal and violet toward the rim
    const base = mix(col, '#000000', .3), g = c.createRadialGradient(r*.8, r*.7, r*.1, r, r, r);
    g.addColorStop(0, tint(base, .2)); g.addColorStop(.45, base); g.addColorStop(.72, '#1fb5a8'); g.addColorStop(.88, '#6a4bd6'); g.addColorStop(1, '#c04fd0');
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    sphereShade(c, s);
  } else if (mat === 'holografico'){
    // foil: rainbow bands swept across a silvery ball, tinted by the part's color
    c.fillStyle = tint(col, .6); c.fillRect(0, 0, s, s);
    const g = c.createConicGradient ? c.createConicGradient(-.6, r*.8, r*.7) : c.createLinearGradient(0, 0, s, s);
    ['#ff6ad5','#c774e8','#ad8cff','#8795e8','#94d0ff','#7dffcf','#fff47d','#ffb86b','#ff6ad5'].forEach((h, i, a) => g.addColorStop(i/(a.length - 1), h));
    c.globalAlpha = .75; c.fillStyle = g; c.fillRect(0, 0, s, s); c.globalAlpha = 1;
    c.fillStyle = rgba(col, .18); c.fillRect(0, 0, s, s);
    sphereShade(c, s);
  } else if (mat === 'pasto'){
    // a patch of short, dense lawn: dark at the roots, blades standing close, greens that vary and a few dry ones
    const tone = grassTone(col), rnd = rng(7);
    c.fillStyle = mix(tone, '#000000', .6); c.fillRect(0, 0, s, s);
    c.lineCap = 'round';
    for (let i = 0; i < s*11; i++){
      const t = i/(s*11), x = rnd()*s*1.1 - s*.05, y = s*(.08 + 1.0*rnd()), h = s*(.07 + rnd()*.11), lean = (rnd() - .5)*h*.9;
      const g = rnd() < .08 ? mix(tone, '#d9c27a', .6) : mix(tone, rnd() < .5 ? '#9fbf4a' : '#2f5a1c', rnd()*.4);
      c.strokeStyle = mix(mix(g, '#000000', .5*(1 - t)), tint(g, .25*t), .5);
      c.lineWidth = Math.max(.8, s*(.008 + .01*rnd()));
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean*.2, y - h*.8, x + lean, y - h*(.75 + .2*rnd())); c.stroke();
    }
    sphereShade(c, s);
  } else if (mat === 'acrilico'){
    // frosted acrylic: a checkerboard behind, blurred and washed in the part's color; light glows through the body
    const n = 6, q = s/n, back = document.createElement('canvas'); back.width = back.height = s;
    const bc = back.getContext('2d');
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ bc.fillStyle = (i + j) % 2 ? '#b9bac2' : '#f6f6f8'; bc.fillRect(i*q, j*q, q, q); }
    if ('filter' in c){ c.filter = `blur(${Math.max(2, s*.05)}px)`; c.drawImage(back, 0, 0); c.filter = 'none'; }
    else { c.globalAlpha = .45; c.drawImage(back, 0, 0); c.globalAlpha = 1; }
    c.fillStyle = rgba(mix('#ffffff', col, .7), .62); c.fillRect(0, 0, s, s);
    const g = c.createRadialGradient(r*.9, r*.8, r*.1, r, r, r);
    g.addColorStop(0, rgba(tint(col, .55), .55)); g.addColorStop(.75, 'rgba(255,255,255,0)'); g.addColorStop(1, rgba(mix(col, '#000000', .35), .5));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
  } else if (mat === 'oxido'){
    c.drawImage(makeTexCanvas('oxido', col), 0, 0, TS*.58, TS*.58, 0, 0, s, s);
    sphereShade(c, s);
  } else if (mat === 'goma'){
    // rubber: flat, soft shading, a faint dusty sheen at the rim and no highlight
    c.fillStyle = mix(col, '#000000', .08); c.fillRect(0, 0, s, s);
    sphereShade(c, s);
    const g = c.createRadialGradient(r, r, r*.7, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, rgba(tint(col, .4), .28));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
  } else {
    c.fillStyle = col; c.fillRect(0, 0, s, s);
    sphereShade(c, s);
  }
  sphereGloss(c, s, fin);
  c.restore();
  c.beginPath(); c.arc(r, r, r - .75, 0, Math.PI*2); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.5; c.stroke();
}
/* ================= printed patterns (Textura) ================= */
// One square tile that repeats seamlessly. Mono patterns are white on transparent and get inked later;
// graffiti carries its own colors. Strokes that cross an edge are drawn again on the opposite side.
const PT = 512, patCache = new Map();
const lerp = (a, b, t) => a + (b - a)*t;
function wrapDraw(c, fn){ for (const ox of [-PT, 0, PT]) for (const oy of [-PT, 0, PT]){ c.save(); c.translate(ox, oy); fn(c); c.restore(); } }
function legacyTile(t){
  const key = `${t.k}|${t.separacion}|${t.grosor}`;
  if (patCache.has(key)) return patCache.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = PT;
  const c = cv.getContext('2d'), n = Math.round(lerp(22, 3, t.separacion/100)), per = PT/n, g = t.grosor/100;
  c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
  const lw = Math.max(1.5, lerp(1.5, per*.8, g));
  if (t.k === 'ondas' || t.k === 'rayas' || t.k === 'zigzag'){
    c.lineWidth = lw;
    for (let i = -1; i <= n; i++){   // one extra row above and below so strokes that cross the edge tile seamlessly
      const y0 = (i + .5)*per;
      c.beginPath();
      if (t.k === 'rayas'){ c.moveTo(-10, y0); c.lineTo(PT + 10, y0); }
      else if (t.k === 'ondas'){ for (let x = -8; x <= PT + 8; x += 4){ const y = y0 + per*.32*Math.sin(x/PT*Math.PI*2*3); x < -4 ? c.moveTo(x, y) : c.lineTo(x, y); } }
      else { const teeth = 8; for (let j = 0; j <= teeth; j++){ const x = j*PT/teeth, y = y0 + (j % 2 ? per*.3 : -per*.3); j ? c.lineTo(x, y) : c.moveTo(x, y); } }
      c.stroke();
    }
  } else if (t.k === 'cuadricula'){
    c.lineWidth = Math.max(1.5, lw*.5);
    for (let i = 0; i < n; i++){ const v = (i + .5)*per; c.beginPath(); c.moveTo(0, v); c.lineTo(PT, v); c.moveTo(v, 0); c.lineTo(v, PT); c.stroke(); }
  } else if (t.k === 'puntos'){
    const r = Math.max(1.5, lerp(1.5, per*.42, g));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ c.beginPath(); c.arc((i + .5)*per, (j + .5)*per, r, 0, Math.PI*2); c.fill(); }
  } else if (t.k === 'formas'){
    // oscilloscope rows: sine, square, saw and triangle, four periods per tile so every row tiles sideways
    c.lineWidth = Math.max(1.5, lw*.6);
    const shapes = ['sine', 'square', 'saw', 'tri'], periods = 4, amp = per*.3;
    const wave = (k, ph) => k === 'sine' ? Math.sin(ph*Math.PI*2) : k === 'square' ? (ph % 1 < .5 ? 1 : -1)
      : k === 'saw' ? 1 - 2*(ph % 1) : 1 - 4*Math.abs((ph % 1) - .5);
    for (let i = -1; i <= n; i++){
      // row -1 and row n repeat the last and first rows, so strokes crossing the top and bottom edges match
      const y0 = (i + .5)*per, k = shapes[(((i % n) + n) % n) % 4];
      c.beginPath();
      for (let x = 0; x <= PT; x += 2){
        const y = y0 - amp*wave(k, x/PT*periods);
        x ? c.lineTo(x, y) : c.moveTo(x, y);   // 2px steps turn the jumps of square and saw into vertical edges
      }
      c.stroke();
    }
  } else if (t.k === 'circuito'){
    // traces routed on a grid with 45° bends, ending in pads; a few chips with pin rows and some vias
    const rnd = rng(4242), cells = Math.round(lerp(28, 8, t.separacion/100)), q = PT/cells;
    const tw = Math.max(1.5, lerp(1.5, q*.45, g)), dirs = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    const traces = Math.round(cells*1.6);
    wrapDraw(c, cc => {
      cc.strokeStyle = cc.fillStyle = '#fff'; cc.lineCap = 'round'; cc.lineJoin = 'round';
      const r2 = rng(4242);
      for (let i = 0; i < traces; i++){
        let x = Math.floor(r2()*cells)*q, y = Math.floor(r2()*cells)*q, d = Math.floor(r2()*4)*2;
        const pts = [[x, y]], steps = 3 + Math.floor(r2()*9);
        for (let k = 0; k < steps; k++){
          if (r2() < .3) d = (d + (r2() < .5 ? 1 : 7)) % 8;          // a 45° turn now and then
          else if (d % 2) d = (d + (r2() < .5 ? 1 : 7)) % 8;          // diagonals straighten out again
          x += dirs[d][0]*q; y += dirs[d][1]*q; pts.push([x, y]);
        }
        cc.lineWidth = tw; cc.beginPath(); pts.forEach(([px, py], k) => k ? cc.lineTo(px, py) : cc.moveTo(px, py)); cc.stroke();
        for (const [px, py] of [pts[0], pts[pts.length - 1]]){
          cc.beginPath(); cc.arc(px, py, tw*1.5 + 1.5, 0, Math.PI*2); cc.fill();
          cc.save(); cc.globalCompositeOperation = 'destination-out'; cc.beginPath(); cc.arc(px, py, tw*.6, 0, Math.PI*2); cc.fill(); cc.restore();
        }
      }
      const chips = Math.max(1, Math.round(cells/7));
      for (let i = 0; i < chips; i++){
        const cx = Math.floor(r2()*cells)*q, cy = Math.floor(r2()*cells)*q, w = q*(3 + Math.floor(r2()*3)), h = q*2;
        cc.lineWidth = Math.max(1.5, tw*.6); cc.strokeRect(cx - w/2, cy - h/2, w, h);
        for (let k = -w/2 + q*.5; k < w/2; k += q*.5){ cc.fillRect(cx + k - tw*.4, cy - h/2 - q*.35, tw*.8, q*.35); cc.fillRect(cx + k - tw*.4, cy + h/2, tw*.8, q*.35); }
      }
    });
  } else if (t.k === 'stickers'){
    const rnd = rng(77), pal = ['#ff3b6b','#ffd23f','#3bceac','#2f7fd8','#8b5cf6','#ff7a1a','#151515','#f4f4f5'];
    const labels = ['VCO','VCF','LFO','ADSR','OSC','MIX','1970','♪','∿','ON','A-440','GLIDE'];
    const count = Math.round(lerp(30, 5, t.separacion/100)), size = lerp(28, 96, g);
    for (let i = 0; i < count; i++){
      const x = rnd()*PT, y = rnd()*PT, rot = (rnd() - .5)*1.2, col = pal[Math.floor(rnd()*pal.length)];
      const kind = Math.floor(rnd()*3), label = labels[Math.floor(rnd()*labels.length)], sz = size*(.75 + rnd()*.5);
      const ink = lum(col) > .55 ? '#151515' : '#ffffff';
      wrapDraw(c, cc => {
        cc.save(); cc.translate(x, y); cc.rotate(rot);
        cc.beginPath();
        if (kind === 0) cc.arc(0, 0, sz*.5, 0, Math.PI*2);
        else if (kind === 1){ const w = sz*1.25, h = sz*.7, r = h*.3; cc.moveTo(-w/2 + r, -h/2); cc.arcTo(w/2, -h/2, w/2, h/2, r); cc.arcTo(w/2, h/2, -w/2, h/2, r); cc.arcTo(-w/2, h/2, -w/2, -h/2, r); cc.arcTo(-w/2, -h/2, w/2, -h/2, r); }
        else for (let k = 0; k < 10; k++){ const a = -Math.PI/2 + k*Math.PI/5, rr = k % 2 ? sz*.27 : sz*.56; k ? cc.lineTo(Math.cos(a)*rr, Math.sin(a)*rr) : cc.moveTo(Math.cos(a)*rr, Math.sin(a)*rr); }
        cc.closePath();
        cc.fillStyle = 'rgba(0,0,0,.18)'; cc.save(); cc.translate(sz*.04, sz*.06); cc.fill(); cc.restore();
        cc.lineWidth = sz*.11; cc.strokeStyle = '#ffffff'; cc.lineJoin = 'round'; cc.stroke();
        cc.fillStyle = col; cc.fill();
        cc.fillStyle = ink; cc.font = `800 ${Math.round(sz*(label.length > 3 ? .26 : .36))}px "Helvetica Neue", Arial, sans-serif`;
        cc.textAlign = 'center'; cc.textBaseline = 'middle'; cc.fillText(label, 0, sz*.02);
        cc.restore();
      });
    }
  } else if (t.k === 'grafiti'){
    // street-art tags: graffiti hand lettering with a fat black marker outline, drips, swooshes, arrows and stars
    const rnd = rng(1970), pal = ['#ff3b6b','#ffd23f','#3bceac','#2f7fd8','#8b5cf6','#ff7a1a','#f4f4f5','#7dff8a'];
    const words = ['FUZZ','NOISE','VCF','OSC','LOUD','WAVE','ECHO','BASS','ANALOG','1970','SYNTH','LFO','GLIDE','RES'];
    const TAG = '"Sedgwick Ave Display", "Permanent Marker", "Marker Felt", cursive', MARK = '"Permanent Marker", "Marker Felt", cursive';
    const tags = Math.round(lerp(14, 3, t.separacion/100)), k = lerp(.65, 1.5, g);
    for (let i = 0; i < tags; i++){
      const x = rnd()*PT, y = rnd()*PT, rot = (rnd() - .5)*.6, col = pal[Math.floor(rnd()*pal.length)];
      const word = words[Math.floor(rnd()*words.length)], size = (30 + rnd()*34)*k, font = rnd() < .6 ? TAG : MARK;
      const w = size*word.length*.3, drips = Array.from({length: 2 + Math.floor(rnd()*4)}, () => [(rnd() - .5)*w*1.6, 12 + rnd()*55*k]);
      const swoosh = rnd() < .45, star = rnd() < .35, crown = !star && rnd() < .25;
      wrapDraw(c, cc => {
        cc.save(); cc.translate(x, y); cc.rotate(rot);
        cc.font = `${Math.round(size)}px ${font}`; cc.textAlign = 'center'; cc.textBaseline = 'middle';
        cc.lineJoin = 'round'; cc.lineCap = 'round';
        cc.lineWidth = size*.2; cc.strokeStyle = '#111111'; cc.strokeText(word, 0, 0);
        cc.fillStyle = col; cc.fillText(word, 0, 0);
        cc.lineWidth = Math.max(1.5, size*.035); cc.strokeStyle = 'rgba(255,255,255,.7)'; cc.strokeText(word, -size*.03, -size*.04);
        cc.strokeStyle = cc.fillStyle = col; cc.lineWidth = Math.max(2, size*.07);
        for (const [dx, len] of drips){
          cc.beginPath(); cc.moveTo(dx, size*.22); cc.lineTo(dx, size*.22 + len); cc.stroke();
          cc.beginPath(); cc.arc(dx, size*.22 + len, cc.lineWidth*.75, 0, Math.PI*2); cc.fill();
        }
        cc.strokeStyle = '#111111'; cc.lineWidth = Math.max(2, size*.08);
        if (swoosh){
          cc.beginPath(); cc.moveTo(-w, size*.6); cc.quadraticCurveTo(0, size*.95, w, size*.5); cc.stroke();
          cc.beginPath(); cc.moveTo(w - size*.25, size*.4); cc.lineTo(w, size*.5); cc.lineTo(w - size*.2, size*.72); cc.stroke();
        }
        if (star){
          cc.lineWidth = Math.max(1.5, size*.05); cc.beginPath();
          for (let q = 0; q < 10; q++){ const an = -Math.PI/2 + q*Math.PI/5, rr = q % 2 ? size*.13 : size*.3; const px = w*1.05 + Math.cos(an)*rr, py = -size*.55 + Math.sin(an)*rr; q ? cc.lineTo(px, py) : cc.moveTo(px, py); }
          cc.closePath(); cc.stroke();
        }
        if (crown){
          cc.lineWidth = Math.max(1.5, size*.05); const cx = -w*.4, cy = -size*.75, cw = size*.5;
          cc.beginPath(); cc.moveTo(cx - cw/2, cy + cw*.3); cc.lineTo(cx - cw/2, cy - cw*.2); cc.lineTo(cx - cw/4, cy + cw*.05); cc.lineTo(cx, cy - cw*.3); cc.lineTo(cx + cw/4, cy + cw*.05); cc.lineTo(cx + cw/2, cy - cw*.2); cc.lineTo(cx + cw/2, cy + cw*.3); cc.closePath(); cc.stroke();
        }
        cc.restore();
      });
    }
  } else if (t.k === 'pollock'){
    // drip painting: flung lines that thicken and thin as they travel, layered color by color, with splatter
    const rnd = rng(1912), cols = ['#111111','#f4f1e8','#c9a227','#8a2b1e','#6b6f73','#2f4f6f'];
    const perColor = Math.round(lerp(14, 3, t.separacion/100)), wb = lerp(1, 7, g);
    for (const col of cols){
      for (let i = 0; i < perColor; i++){
        let x = rnd()*PT, y = rnd()*PT, ang = rnd()*Math.PI*2, sp = 10 + rnd()*22;
        const pts = [[x, y, wb*(.4 + rnd())]];
        for (let k2 = 0, steps = 10 + Math.floor(rnd()*22); k2 < steps; k2++){
          ang += (rnd() - .5)*1.6; x += Math.cos(ang)*sp; y += Math.sin(ang)*sp;
          pts.push([x, y, wb*(.15 + rnd()*1.5)]);
        }
        const drops = Array.from({length: 4 + Math.floor(rnd()*14)}, () => { const q = pts[Math.floor(rnd()*pts.length)]; return [q[0] + (rnd() - .5)*40, q[1] + (rnd() - .5)*40, .6 + rnd()*wb*.7]; });
        wrapDraw(c, cc => {
          cc.strokeStyle = cc.fillStyle = col; cc.lineCap = 'round'; cc.lineJoin = 'round';
          for (let k2 = 1; k2 < pts.length; k2++){
            const [x0, y0, w0] = pts[k2 - 1], [x1, y1, w1] = pts[k2];
            cc.lineWidth = (w0 + w1)/2; cc.beginPath(); cc.moveTo(x0, y0);
            cc.quadraticCurveTo((x0 + x1)/2 + (w1 - w0)*3, (y0 + y1)/2 - (w1 - w0)*3, x1, y1); cc.stroke();
          }
          for (const [dx, dy, dr] of drops){ cc.beginPath(); cc.arc(dx, dy, dr, 0, Math.PI*2); cc.fill(); }
        });
      }
    }
  } else if (t.k === 'garabatos'){
    // colored marker scribbles: loose overlapping loops in bright markers
    const rnd = rng(311), pal = ['#ff3b6b','#ffd23f','#3bceac','#2f7fd8','#8b5cf6','#ff7a1a','#7dff8a','#ff5fd2'];
    const count = Math.round(lerp(22, 4, t.separacion/100)), w = lerp(2.5, 14, g);
    for (let i = 0; i < count; i++){
      const cx = rnd()*PT, cy = rnd()*PT, col = pal[Math.floor(rnd()*pal.length)], R = 18 + rnd()*46;
      const turns = 3 + rnd()*5, dx = (rnd() - .5)*9, dy = (rnd() - .5)*9, ph = rnd()*6.28, sq = .55 + rnd()*.6;
      const pts = [];
      for (let a = 0; a < turns*Math.PI*2; a += .12){
        const rr = R*(.65 + .35*Math.sin(a*.37 + ph));
        pts.push([cx + Math.cos(a)*rr + a*dx, cy + Math.sin(a*1.13)*rr*sq + a*dy]);
      }
      wrapDraw(c, cc => {
        cc.globalAlpha = .88; cc.strokeStyle = col; cc.lineWidth = w; cc.lineCap = 'round'; cc.lineJoin = 'round';
        cc.beginPath(); pts.forEach(([px, py], k2) => k2 ? cc.lineTo(px, py) : cc.moveTo(px, py)); cc.stroke();
        cc.globalAlpha = 1;
      });
    }
  }
  if (patCache.size > 40) patCache.clear();
  patCache.set(key, cv);
  return cv;
}
/* ================= the printed interventions on trial =================
   Each one (PAT_NEW, filled in below) draws one seamless tile of its own size: color with coverage in alpha, and the
   body of its medium (paint, paper layers, vinyl) as a height map. Its medium also sets how the print sits on the
   material: its roughness, its relief, and how much of the surface under it it hides (ink soaks in, paint covers). */
const PAT_NEW = {};
// medium: [roughness, relief in cm at white in the height map, how much it replaces the surface under it]
const MEDIUM = {pintura:[.3, .035, 1], aerosol:[.58, .004, .92], vinilo:[.2, .018, 1], papel:[.86, .028, 1], tinta:[.5, 0, .35], laminado:[.42, 0, .85], esmalte:[.1, .002, 1]};
const isOwn = k => PAT_NEW[k] ? !!PAT_NEW[k].own : FREE_PATTERNS.has(k);
// a pattern's own starting settings, curated for it
function patDefaults(k){
  const P = PAT_NEW[k]; if (!P) return {k};
  return {k, escala:P.escala[2], densidad:P.densidad, grosor:P.grosor, angulo:0, intensidad:100, tinta:'auto', sup:patSup(k)};
}
// lo: a quick 512 px draft (while a slider is being dragged and for the small circles in the panel)
function patternTile(t, lo = false){
  const P = PAT_NEW[t.k];
  if (!P) return legacyTile({...t, separacion: 100 - (t.densidad ?? 50)});
  // the ones drawn pixel by pixel (putImageData ignores the scale) are drawn straight at the size asked: those marked
  // lores draw the same picture at any size, so their draft is 512 too (16 times fewer pixels); the rest always whole
  const S = P.size, px = lo && (!P.pixels || P.lores) ? Math.min(512, S) : S, key = `${t.k}|${t.densidad}|${t.grosor}|${px}`;
  if (patCache.has(key)) return patCache.get(key);
  if (lo){ const full = patCache.get(`${t.k}|${t.densidad}|${t.grosor}|${S}`); if (full) return full; }
  const cv = document.createElement('canvas'), hv = document.createElement('canvas'); cv.width = cv.height = hv.width = hv.height = px;
  const c = cv.getContext('2d'), h = hv.getContext('2d');
  h.fillStyle = '#000'; h.fillRect(0, 0, px, px);
  if (!P.pixels){ c.scale(px/S, px/S); h.scale(px/S, px/S); }
  c.lineCap = h.lineCap = 'round'; c.lineJoin = h.lineJoin = 'round';
  try { P.draw(c, h, P.pixels ? px : S, t); } catch (e){ console.error('pattern ' + t.k, e); }
  cv.hmap = hv;
  if (patCache.size > 60) patCache.clear();
  patCache.set(key, cv);
  return cv;
}
// ink: null keeps the tile's own colors (the multicolor prints, always); otherwise paint every stroke in that color
function inkedTile(t, ink, lo = false){
  const tile = patternTile(t, lo); if (!ink) return tile;
  const W = tile.width, cv = document.createElement('canvas'); cv.width = cv.height = W;
  const c = cv.getContext('2d'); c.drawImage(tile, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = ink; c.fillRect(0, 0, W, W);
  return cv;
}
// one ink for the whole instrument: a chosen color, or on "auto" a tone that contrasts with the case
// the graphic prints of the brief are black on a light ground (or white on a dark one), at full contrast
const BW_PRINTS = new Set(['opart', 'reticula', 'bacterio', 'suminagashi', 'partitura', 'dazzle']);
const inkFor = (t, caseCol) => t.tinta !== 'auto' ? t.tinta : BW_PRINTS.has(t.k) ? (lum(caseCol) > .42 ? '#141414' : '#f4f2ec') : contrast(caseCol);
// a round swatch of the pattern over a base color, at the chosen scale and angle
function drawPatternOrb(cv, t, base, ink){
  const s = cv.width, r = s/2, c = cv.getContext('2d');
  c.clearRect(0, 0, s, s); c.save();
  c.beginPath(); c.arc(r, r, r, 0, Math.PI*2); c.clip();
  c.fillStyle = base; c.fillRect(0, 0, s, s);
  if (t.k === 'ninguna'){
    c.strokeStyle = rgba(contrast(base), .55); c.lineWidth = s*.05; c.lineCap = 'round';
    c.beginPath(); c.moveTo(s*.28, s*.72); c.lineTo(s*.72, s*.28); c.stroke();
  } else {
    const P = PAT_NEW[t.k], tile = inkedTile(t, isOwn(t.k) ? null : ink, true), W = tile.width;
    // bigger scale, fewer repeats in the circle; the new prints show about a hand's width of themselves
    const tilePx = P ? s*lerp(1.2, 3, (t.escala - P.escala[0])/Math.max(1, P.escala[1] - P.escala[0])) : s*lerp(.32, 1.3, (t.escala - 4)/36);
    c.translate(r, r); c.rotate(t.angulo*Math.PI/180); c.scale(tilePx/W, tilePx/W);
    c.globalAlpha = .2 + .8*t.intensidad/100; c.fillStyle = c.createPattern(tile, 'repeat');
    c.fillRect(-W*4, -W*4, W*8, W*8);
  }
  c.restore();
  c.beginPath(); c.arc(r, r, r - .75, 0, Math.PI*2); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.5; c.stroke();
}

/* ---- printed interventions B (Bacterio, Supersurface, Op art, Suminagashi, Delft) ---- */
/* ===== new printed patterns, set B: Bacterio, Retícula, Op art, Suminagashi, Delft =====
   Each entry paints one seamless S×S tile; marks only, the material underneath is the ground.
   Mono patterns (own:false) paint white and get inked later; Delft paints its own blues (alpha = how much pigment). */

// draw fn once for every copy of the box [x0,x1]×[y0,y1] that touches the tile, so marks crossing an edge come back on the other side
function pb_wrap(c, S, x0, y0, x1, y1, fn){
  for (const ox of [-S, 0, S]){
    if (x1 + ox < 0 || x0 + ox > S) continue;
    for (const oy of [-S, 0, S]){
      if (y1 + oy < 0 || y0 + oy > S) continue;
      c.save(); c.translate(ox, oy); fn(c); c.restore();
    }
  }
}
// n points on the unit torus in Mitchell's best-candidate order: every prefix is evenly spread, so a density is just a prefix
function pb_blue(n, seed){
  const r = rng(seed), X = new Float32Array(n), Y = new Float32Array(n);
  X[0] = r(); Y[0] = r();
  for (let i = 1; i < n; i++){
    let bx = 0, by = 0, bd = -1;
    for (let j = 0; j < 10; j++){
      const x = r(), y = r(); let d = 9;
      for (let q = 0; q < i; q++){
        let dx = Math.abs(x - X[q]), dy = Math.abs(y - Y[q]);
        if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy;
        const e = dx*dx + dy*dy; if (e < d) d = e;
      }
      if (d > bd){ bd = d; bx = x; by = y; }
    }
    X[i] = bx; Y[i] = by;
  }
  return {X, Y};
}
// a stroke whose width follows prof(s) along the path (0..1), filled as one shape so translucent strokes stay even;
// round ends where the profile leaves width there
function pb_brush(c, pts, w0, prof){
  const n = pts.length; if (n < 2) return;
  const L = [], R = [], W = [];
  for (let i = 0; i < n; i++){
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const w = Math.max(.15, w0*prof(i/(n - 1))/2); W.push(w);
    L.push([pts[i][0] - ty*w, pts[i][1] + tx*w]); R.push([pts[i][0] + ty*w, pts[i][1] - tx*w]);
  }
  const p0 = pts[0], p1 = pts[n - 1];
  const a0 = Math.atan2(L[0][1] - p0[1], L[0][0] - p0[0]), a1 = Math.atan2(R[n - 1][1] - p1[1], R[n - 1][0] - p1[0]);
  c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) c.lineTo(L[i][0], L[i][1]);
  c.arc(p1[0], p1[1], W[n - 1], a1 + Math.PI, a1, true);
  for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.arc(p0[0], p0[1], W[0], a0 + Math.PI, a0, true);
  c.closePath(); c.fill();
}
// points along a cubic Bézier
function pb_bz(p0, p1, p2, p3, n){
  const out = [];
  for (let i = 0; i <= n; i++){
    const s = i/n, u = 1 - s, a = u*u*u, b = 3*u*u*s, d = 3*u*s*s, e = s*s*s;
    out.push([a*p0[0] + b*p1[0] + d*p2[0] + e*p3[0], a*p0[1] + b*p1[1] + d*p2[1] + e*p3[1]]);
  }
  return out;
}

/* ---------- Bacterio: small black signs, wavy and absurd, evenly scattered at every angle ---------- */
// a sign as a centreline of length L integrated from a curvature function, with its width along it; or a lumpy blob
function pb_bactShape(r, L, W){
const k = r();
if (k < .08){
  const R = L*(.12 + .05*r()), ph = r()*6.283, sq = .7 + .25*r(), out = [];
  for (let i = 0; i < 30; i++){
    const a = i/30*Math.PI*2, rr = R*(1 + .12*Math.sin(2*a + ph) + .06*Math.sin(3*a + 2*ph));
    out.push([Math.cos(a)*rr, Math.sin(a)*rr*sq]);
  }
  return {blob:out};
}
let kap, prof;
if (k < .6){         // a worm swimming: two wiggles beating against each other, so no two read alike
  const f = .6 + 1.1*r(), K = (4 + 6*r())*(r() < .5 ? -1 : 1), ph = r()*6.283, f2 = 1.7 + 1.6*r(), K2 = (2 + 4*r())*(r() < .5 ? -1 : 1), ph2 = r()*6.283;
  kap = s => K*Math.sin(2*Math.PI*f*s + ph) + K2*Math.sin(2*Math.PI*f2*s + ph2);
  prof = s => .42 + .58*Math.pow(Math.sin(Math.PI*s), .55);
} else if (k < .78){ // a hook that bends in at its tail, never closing on itself
  const K0 = (r() - .5)*2, K1 = (5 + 7*r())*(r() < .5 ? -1 : 1);
  kap = s => K0 + K1*s*s;
  prof = s => .35 + .65*Math.pow(1 - s, .5)*Math.min(1, s*6 + .5);
} else if (k < .9){  // a lazy arc with a twitch at one end
  const K = (2 + 1.6*r())*(r() < .5 ? -1 : 1), T = (r() - .5)*14;
  kap = s => K + T*Math.max(0, s - .7);
  prof = s => .45 + .55*Math.pow(Math.sin(Math.PI*s), .7);
} else {             // a kinked worm: two bends the opposite way
  const K = (9 + 7*r())*(r() < .5 ? -1 : 1), a = .25 + .15*r(), b = .65 + .15*r();
  kap = s => K*(Math.exp(-Math.pow((s - a)/.09, 2)) - Math.exp(-Math.pow((s - b)/.09, 2)));
  prof = s => .45 + .55*Math.pow(Math.sin(Math.PI*s), .6);
}
  const M = 32, pts = [], ws = []; let x = 0, y = 0, th = 0, mnx = 0, mxx = 0, mny = 0, mxy = 0;
  for (let i = 0; i <= M; i++){
    const s = i/M; pts.push([x, y]); ws.push(W*prof(s)*(.92 + .16*Math.sin(s*9 + k*40)));
    th += kap(s)*(1/M); x += Math.cos(th)*L/M; y += Math.sin(th)*L/M;
    mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y);
  }
  const cx = (mnx + mxx)/2, cy = (mny + mxy)/2;
  return {pts:pts.map(([px, py]) => [px - cx, py - cy]), ws};
}
function pb_fillSign(c, sh){
  c.beginPath();
  if (sh.blob){ sh.blob.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); return; }
  const {pts, ws} = sh, n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++){
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const w = ws[i]/2; L.push([pts[i][0] - ty*w, pts[i][1] + tx*w]); R.push([pts[i][0] + ty*w, pts[i][1] - tx*w]);
  }
  c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) c.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath(); c.fill();
  c.beginPath(); c.arc(pts[0][0], pts[0][1], ws[0]/2, 0, Math.PI*2); c.fill();
  c.beginPath(); c.arc(pts[n - 1][0], pts[n - 1][1], ws[n - 1]/2, 0, Math.PI*2); c.fill();
}
PAT_NEW.bacterio = {
  size:2048, own:false, medium:'laminado', escala:[14, 56, 28], densidad:50, grosor:45, angulo:true,
  draw(c, h, S, t){
    const E = PAT_NEW.bacterio, MAX = 1500, P = E._pts || (E._pts = pb_blue(MAX, 1987));
    const n = Math.round(lerp(240, MAX, Math.pow(t.densidad/100, 1.15)));
    const L = S*.7/Math.sqrt(lerp(n, 640, .6)), W = L*lerp(.08, .22, t.grosor/100);
    c.fillStyle = '#fff';
    for (let i = 0; i < n; i++){
      const r = rng(7919*i + 13), x = P.X[i]*S, y = P.Y[i]*S, a = r()*Math.PI*2, sz = L*(.78 + .44*r());
      const sh = pb_bactShape(r, sz, W*(.85 + .3*r())), e = sz*.75;
      pb_wrap(c, S, x - e, y - e, x + e, y + e, cc => { cc.translate(x, y); cc.rotate(a); pb_fillSign(cc, sh); });
    }
  }
};

/* ---------- Retícula: a ruled Cartesian grid, straight, equidistant, crisp ---------- */
// densidad = squares per tile side (a whole number, so the grid lines up from one face to the next);
// grosor = line weight, within a narrow range: always a fine rule, never a bar
PAT_NEW.reticula = {
  size:2048, own:false, medium:'laminado', escala:[18, 72, 36], densidad:47, grosor:30, angulo:false,
  draw(c, h, S, t){
    const n = Math.round(lerp(5, 20, t.densidad/100)), cell = S/n, w = cell*lerp(.022, .075, t.grosor/100);
    c.fillStyle = '#fff';
    for (let i = 0; i < n; i++){
      const v = (i + .5)*cell - w/2;
      c.fillRect(v, 0, w, S); c.fillRect(0, v, S, w);
    }
  }
};

/* ---------- Op art: black bands that swell, tighten and bend by steady progressions ---------- */
// The bands are the stripes of one phase field, periodic over the tile:
//   - their spacing breathes from top to bottom (compression and expansion),
//   - their bend grows from straight to a steep, sharpened swing and back again,
//   - the crests drift sideways a full period over the tile, so the swing travels diagonally,
//   - the black share of each band thickens and thins on a slow diagonal, which makes the field vibrate.
// Coverage is computed from the distance to the band edge in pixels, so every edge is antialiased.
PAT_NEW.opart = {
  size:2048, own:false, medium:'pintura', escala:[30, 90, 60], densidad:50, grosor:50, angulo:true,
  draw(c, h, S, t){
    const TAU = Math.PI*2, N = Math.round(lerp(18, 64, t.densidad/100)), duty0 = lerp(.3, .62, t.grosor/100);
    const img = c.createImageData(S, S), d = img.data;
    const s3 = new Float32Array(S + 1), c3 = new Float32Array(S + 1), s6 = new Float32Array(S + 1), c6 = new Float32Array(S + 1), s1 = new Float32Array(S + 1), c1 = new Float32Array(S + 1);
    for (let x = 0; x <= S; x++){
      const u = x/S;
      s3[x] = Math.sin(TAU*3*u); c3[x] = Math.cos(TAU*3*u); s6[x] = Math.sin(TAU*6*u); c6[x] = Math.cos(TAU*6*u);
      s1[x] = Math.sin(TAU*u); c1[x] = Math.cos(TAU*u);
    }
    const Amax = .085*N;
    const row = (y, out) => {
      const v = y/S;
      const P = N*v + N*.16/TAU*Math.sin(TAU*v + .4);              // spacing breathes: ±16 %
      const A = Amax*Math.pow(.5 - .5*Math.cos(TAU*v), 1.6);         // the swing grows and dies away
      const A2 = .28*A*A/Math.max(1e-6, Amax);                       // sharper crests where it swings most
      const ps = TAU*v, cp = Math.cos(ps), sp = Math.sin(ps), cq = Math.cos(2*ps + 1.1), sq = Math.sin(2*ps + 1.1);
      const B = .9*Math.sin(TAU*2*v);                                // a gentle lean across the width
      const ca = Math.cos(TAU*v + .5), sa = Math.sin(TAU*v + .5);   // the swing also grows from one side to the other
      for (let x = 0; x <= S; x++){
        const m = .7 + .3*(s1[x]*ca + c1[x]*sa);
        out[x] = P + m*(A*(s3[x]*cp + c3[x]*sp) + m*A2*(s6[x]*cq + c6[x]*sq)) + B*s1[x];
      }
    };
    let cur = new Float32Array(S + 1), nxt = new Float32Array(S + 1);
    row(0, cur);
    for (let y = 0; y < S; y++){
      row(y + 1, nxt);
      const v = y/S;
      for (let x = 0; x < S; x++){
        const ph = cur[x], gx = cur[x + 1] - ph, gy = nxt[x] - ph, g = Math.sqrt(gx*gx + gy*gy) + 1e-6;
        const duty = duty0 + .13*Math.sin(TAU*(x/S + 2*v) + .3);
        const f = ph - Math.floor(ph);
        const dist = f < duty ? Math.min(f, duty - f) : -Math.min(f - duty, 1 - f);
        const a = .5 + dist/g, j = 4*(y*S + x);
        d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = a <= 0 ? 0 : a >= 1 ? 255 : 255*a;
      }
      const tmp = cur; cur = nxt; nxt = tmp;
    }
    c.putImageData(img, 0, 0);
  }
};

/* ---------- Suminagashi: ink rings floated on water and pulled by slow currents ---------- */
// Built the way the sheet is made. Rings are floated at a few centres, each centre a stack of evenly spaced rings;
// every later drop pushes the water already there outward, so older rings wrap
// around it in crescents (the area-preserving drop map of mathematical marbling, faded out toward half a tile so it
// stays seamless). Then a slow current, with a few fine ripples, swings everything about. Each pixel is traced back
// through the current and the drops to the drop it belongs to and how far into it it sits; the rings are bands of
// that depth, a fixed share of each ring, so ink thins where the water stretched and thickens where it crowded.
// Some rings are clear (a touch of the clear brush) and each one carries a little more or less ink.
// The traced field does not depend on the settings, so it is computed once (1024 grid) and only the rings are drawn.
function pb_sumiField(){
  const TAU = Math.PI*2, r = rng(8123), D = [];
  const add = (n, lo, hi) => { for (let i = 0; i < n; i++) D.push({x:r(), y:r(), R:lo + (hi - lo)*r()}); };
  add(3, .22, .26); add(6, .09, .13); add(4, .03, .05);
  // two of the later drops land inside the big ones, as when the brush goes back to a centre already floating
  D[6].x = (D[0].x + .07) % 1; D[6].y = (D[0].y - .05 + 1) % 1; D[10].x = (D[1].x - .05 + 1) % 1; D[10].y = (D[1].y + .06) % 1;
  const samp = (A, n, u, v) => {
    let x = u*n - .5, y = v*n - .5; x -= Math.floor(x/n)*n; y -= Math.floor(y/n)*n;
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
    return (A[y0*n + x0]*(1 - fx) + A[y0*n + x1]*fx)*(1 - fy) + (A[y1*n + x0]*(1 - fx) + A[y1*n + x1]*fx)*fy;
  };
  // the current: a stream function of a few low whole-number waves plus fine ripples (periodic, divergence-free)
  const m = 128, VX = new Float32Array(m*m), VY = new Float32Array(m*m), W = [];
  for (let i = 0; i < 6; i++){
    let kx = Math.round((r() - .5)*4.4), ky = Math.round((r() - .5)*4.4); if (!kx && !ky) kx = 1;
    W.push({kx, ky, a:(.5 + r())/Math.hypot(kx, ky), ph:r()*TAU});
  }
  for (let i = 0; i < 6; i++){
    const an = r()*TAU, kk = 5 + Math.floor(r()*4), kx = Math.round(Math.cos(an)*kk), ky = Math.round(Math.sin(an)*kk);
    W.push({kx, ky, a:.09*(.6 + .8*r())/Math.max(1, Math.hypot(kx, ky)), ph:r()*TAU});
  }
  for (let yy = 0; yy < m; yy++) for (let xx = 0; xx < m; xx++){
    const u = (xx + .5)/m, v = (yy + .5)/m; let vx = 0, vy = 0;
    for (const w of W){ const cs = Math.cos(TAU*(w.kx*u + w.ky*v) + w.ph)*w.a; vx += cs*w.ky; vy -= cs*w.kx; }
    VX[yy*m + xx] = vx; VY[yy*m + xx] = vy;
  }
  const dn = 512, DX = new Float32Array(dn*dn), DY = new Float32Array(dn*dn), steps = 10, dt = .0045;
  for (let yy = 0; yy < dn; yy++) for (let xx = 0; xx < dn; xx++){
    let u = (xx + .5)/dn, v = (yy + .5)/dn;
    for (let s = 0; s < steps; s++){ const vx = samp(VX, m, u, v), vy = samp(VY, m, u, v); u -= vx*dt; v -= vy*dt; }
    DX[yy*dn + xx] = u - (xx + .5)/dn; DY[yy*dn + xx] = v - (yy + .5)/dn;
  }
  // trace every cell of a 1024 grid back through the current, then the drops, newest first
  const n = 1024, ID = new Int8Array(n*n), SV = new Float32Array(n*n), nd = D.length;
  const CX = Float64Array.from(D, p => p.x), CY = Float64Array.from(D, p => p.y), R2 = Float64Array.from(D, p => p.R*p.R);
  for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++){
    const u0 = (xx + .5)/n, v0 = (yy + .5)/n;
    let u = u0 + samp(DX, dn, u0, v0), v = v0 + samp(DY, dn, u0, v0), id = -1, sv = 0;
    for (let j = nd - 1; j >= 0; j--){
      let dx = u - CX[j], dy = v - CY[j]; dx -= Math.round(dx); dy -= Math.round(dy);
      const d2 = dx*dx + dy*dy;
      if (d2 < R2[j]){ id = j; sv = 1 - Math.sqrt(d2/R2[j]); break; }
      const d = Math.sqrt(d2), w = d < .27 ? 1 : d > .47 ? 0 : (t => 1 - t*t*(3 - 2*t))((d - .27)/.2);
      const f = Math.sqrt(1 - R2[j]*w/d2);
      u = CX[j] + dx*f; v = CY[j] + dy*f;
    }
    ID[yy*n + xx] = id; SV[yy*n + xx] = sv;
  }
  // how fast the depth changes, per 1024-grid step, from neighbours in the same drop
  const GR = new Float32Array(n*n);
  for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++){
    const i = yy*n + xx, id = ID[i]; if (id < 0) continue;
    const at = (x, y) => { const k = ((y + n) % n)*n + (x + n) % n; return ID[k] === id ? SV[k] : NaN; };
    const l = at(xx - 1, yy), rr = at(xx + 1, yy), u = at(xx, yy - 1), dd = at(xx, yy + 1), s = SV[i];
    const gx = !isNaN(l) && !isNaN(rr) ? (rr - l)/2 : !isNaN(rr) ? rr - s : !isNaN(l) ? s - l : 0;
    const gy = !isNaN(u) && !isNaN(dd) ? (dd - u)/2 : !isNaN(dd) ? dd - s : !isNaN(u) ? s - u : 0;
    GR[i] = Math.sqrt(gx*gx + gy*gy);
  }
  return {ID, SV, GR, n, R:D.map(p => p.R)};
}
PAT_NEW.suminagashi = {
  size:2048, own:false, medium:'tinta', escala:[25, 80, 45], densidad:50, grosor:30, angulo:true,
  draw(c, h, S, t){
    const E = PAT_NEW.suminagashi, fld = E._f || (E._f = pb_sumiField()), {ID, SV, GR, n, R} = fld;
    // rings per drop: as many as fit at the chosen spacing (tile units), and the inked share of each ring
    const sp = lerp(.016, .0055, t.densidad/100), q = lerp(.07, .3, t.grosor/100), k = n/S;
    const K = R.map(rr => Math.max(2, Math.round(rr/sp)));
    const ink = new Float32Array(4096);
    { const r = rng(331); for (let j = 0; j < 4096; j++){ const a = r(), b = r(); ink[j] = a < .16 ? 0 : .55 + .45*b; } }
    const img = c.createImageData(S, S), d = img.data;
    for (let y = 0; y < S; y++){
      let fy = (y + .5)*k - .5; if (fy < 0) fy += n;
      const y0 = Math.floor(fy), ty = fy - y0, y1 = (y0 + 1) % n;
      for (let x = 0; x < S; x++){
        const j4 = 4*(y*S + x); d[j4] = d[j4 + 1] = d[j4 + 2] = 255;
        let fx = (x + .5)*k - .5; if (fx < 0) fx += n;
        const x0 = Math.floor(fx), tx = fx - x0, x1 = (x0 + 1) % n;
        const i00 = y0*n + x0, i01 = y0*n + x1, i10 = y1*n + x0, i11 = y1*n + x1;
        const w00 = (1 - tx)*(1 - ty), w01 = tx*(1 - ty), w10 = (1 - tx)*ty, w11 = tx*ty;
        // the drop of the nearest sample; blend only the samples that belong to it
        let id = ID[i00], wm = w00;
        if (w01 > wm){ wm = w01; id = ID[i01]; } if (w10 > wm){ wm = w10; id = ID[i10]; } if (w11 > wm){ id = ID[i11]; }
        if (id < 0){ d[j4 + 3] = 0; continue; }
        let ws = 0, s = 0, g = 0;
        if (ID[i00] === id){ ws += w00; s += SV[i00]*w00; g += GR[i00]*w00; }
        if (ID[i01] === id){ ws += w01; s += SV[i01]*w01; g += GR[i01]*w01; }
        if (ID[i10] === id){ ws += w10; s += SV[i10]*w10; g += GR[i10]*w10; }
        if (ID[i11] === id){ ws += w11; s += SV[i11]*w11; g += GR[i11]*w11; }
        s /= ws; g = g/ws*k*K[id] + 1e-7;
        const val = s*K[id], ri = Math.floor(val), a0 = ink[(id*331 + ri*7) & 4095];
        if (!a0 || ri >= K[id] - 1){ d[j4 + 3] = 0; continue; }   // the centre is the last, clear drop
        const dist = (Math.abs(val - ri - .5) - q/2)/g;              // pixels; negative inside the ink
        const a = .5 - dist;
        d[j4 + 3] = a <= 0 ? 0 : 255*a0*(a >= 1 ? 1 : a);
      }
    }
    c.putImageData(img, 0, 0);
  }
};

/* ---------- Delft: cobalt botanical painting, outline (trek) over washes ---------- */
// colors: a deep line blue and a lighter wash blue; alpha is how much pigment the brush left
const pb_D = {line:'#14246b', mid:'#1f3a92', wash:'#2c4fac'};
function pb_rgba(hex, a){ const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }
// a wash: the shape filled thin, darker where the pigment pooled at the rim, with a few brush streaks through it
function pb_wash(c, path, a, rim, r, streak){
  c.save();
  c.fillStyle = pb_rgba(pb_D.wash, a); c.fill(path);
  c.clip(path);
  c.lineJoin = 'round'; c.strokeStyle = pb_rgba(pb_D.mid, rim); c.lineWidth = streak*1.4; c.stroke(path);
  if (streak){
    c.strokeStyle = pb_rgba(pb_D.wash, a*.45); c.lineCap = 'round';
    const b = path._box;
    for (let i = 0; i < 3; i++){
      c.lineWidth = streak*(1.5 + 2*r());
      const y = b[1] + (b[3] - b[1])*(.2 + .6*r());
      c.beginPath(); c.moveTo(b[0] - 5, y + (r() - .5)*streak*3); c.quadraticCurveTo((b[0] + b[2])/2, y + (r() - .5)*streak*6, b[2] + 5, y + (r() - .5)*streak*3); c.stroke();
    }
  }
  c.restore();
}
// a closed path from points, with its box
function pb_path(pts){
  const p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  pts.forEach(([x, y], i) => { i ? p.lineTo(x, y) : p.moveTo(x, y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  p.closePath(); p._box = [x0, y0, x1, y1]; return p;
}
// an outline painted with the fine brush: pressure swells and fades along it
function pb_trek(c, pts, w, r, alpha = .92){
  c.fillStyle = pb_rgba(pb_D.line, alpha);
  const ph = r()*6.28, f = 1.5 + 2*r();
  pb_brush(c, pts, w, s => .35 + .65*Math.pow(Math.sin(Math.PI*Math.min(1, s*1.02)), .5)*(.8 + .2*Math.sin(f*6.28*s + ph)));
}
// a leaf in local frame: base at (0,0), tip at (len,0); one half shaded darker along the midrib, as Delft painters do
function pb_leaf(c, len, wid, curl, r, gw){
  const up = pb_bz([0, 0], [len*.22, -wid*(1.05 + curl)], [len*.68, -wid*(.85 + curl*.6)], [len, curl*wid*.4], 14);
  const dn = pb_bz([len, curl*wid*.4], [len*.7, wid*(.62 - curl*.3)], [len*.25, wid*(.8 - curl*.3)], [0, 0], 14);
  const shape = pb_path([...up, ...dn.slice(1)]);
  pb_wash(c, shape, .4 + .2*r(), .3, r, Math.max(1.2, wid*.12));
  // the darker half: from the midrib to the upper edge
  const mid = pb_bz([0, 0], [len*.3, -wid*.15 + curl*wid*.1], [len*.65, -wid*.1 + curl*wid*.25], [len, curl*wid*.4], 12);
  c.save(); c.clip(shape); c.fillStyle = pb_rgba(pb_D.mid, .5 + .2*r()); c.fill(pb_path([...up, ...mid.slice().reverse()])); c.restore();
  pb_trek(c, up, 2.4*gw, r); pb_trek(c, dn, 1.9*gw, r, .82);
  pb_trek(c, mid.slice(0, 10), 2.2*gw, r);
  // a few veins on the dark side
  const nv = 2 + Math.floor(r()*3);
  for (let i = 0; i < nv; i++){
    const s = .25 + .5*i/Math.max(1, nv - 1), p = mid[Math.round(s*12)], q = up[Math.round(Math.min(14, s*14 + 2))];
    pb_trek(c, [p, [(p[0]*2 + q[0])/3 + wid*.05, (p[1]*2 + q[1])/3], [(p[0] + q[0]*2)/3 + wid*.1, (p[1] + q[1]*2)/3]], 1.3*gw, r, .7);
  }
}
// a tulip seen from the side, cup up along -y in local frame, base at (0,0)
function pb_tulip(c, s, r, gw){
  const side = sg => pb_path([[0, 0], ...pb_bz([0, 0], [sg*s*.55, -s*.15], [sg*s*.75, -s*.7], [sg*s*.42, -s*1.05], 12).slice(1),
    ...pb_bz([sg*s*.42, -s*1.05], [sg*s*.3, -s*.75], [sg*s*.18, -s*.45], [0, -s*.2], 10).slice(1)]);
  const mid = pb_path([...pb_bz([0, -s*.08], [-s*.46, -s*.3], [-s*.36, -s*1.0], [0, -s*1.22], 14),
    ...pb_bz([0, -s*1.22], [s*.36, -s*1.0], [s*.46, -s*.3], [0, -s*.08], 14).slice(1)]);
  for (const sg of [-1, 1]){ const p = side(sg); pb_wash(c, p, .62, .35, r, s*.05); }
  pb_wash(c, mid, .36, .28, r, s*.05);
  // the petal's lines: fine strokes rising from the base
  c.save(); c.clip(mid);
  for (let i = -2; i <= 2; i++){
    const x = i*s*.09;
    pb_trek(c, pb_bz([x*.3, -s*.15], [x*1.1, -s*.45], [x*1.2, -s*.8], [x*.9 + (r() - .5)*s*.04, -s*(1.02 - Math.abs(i)*.06)], 10), 1.4*gw, r, .62);
  }
  c.restore();
  pb_trek(c, pb_bz([0, -s*.08], [-s*.46, -s*.3], [-s*.36, -s*1.0], [0, -s*1.22], 16), 2.6*gw, r);
  pb_trek(c, pb_bz([0, -s*1.22], [s*.36, -s*1.0], [s*.46, -s*.3], [0, -s*.08], 16), 2.6*gw, r);
  for (const sg of [-1, 1]){
    pb_trek(c, pb_bz([0, 0], [sg*s*.55, -s*.15], [sg*s*.75, -s*.7], [sg*s*.42, -s*1.05], 14), 2.4*gw, r);
    pb_trek(c, pb_bz([sg*s*.42, -s*1.05], [sg*s*.3, -s*.75], [sg*s*.2, -s*.45], [sg*s*.12, -s*.32], 8), 1.8*gw, r, .8);
  }
}
// an open flower seen from the front: a ring of rounded petals over a second, darker ring, a dotted heart
function pb_rosette(c, s, r, gw){
  const np = 6 + Math.floor(r()*5), ph = r()*6.283;
  for (const [rr, a, off] of [[1, .36, .5], [.66, .6, 0]]){
    for (let i = 0; i < np; i++){
      const an = ph + (i + off)/np*Math.PI*2, w = Math.PI/np*.95;
      const tip = s*rr*(.92 + .16*r());
      const pts = [[0, 0], ...pb_bz([0, 0], [Math.cos(an - w*1.4)*tip*.7, Math.sin(an - w*1.4)*tip*.7], [Math.cos(an - w*.6)*tip*1.08, Math.sin(an - w*.6)*tip*1.08], [Math.cos(an)*tip, Math.sin(an)*tip], 8).slice(1),
        ...pb_bz([Math.cos(an)*tip, Math.sin(an)*tip], [Math.cos(an + w*.6)*tip*1.08, Math.sin(an + w*.6)*tip*1.08], [Math.cos(an + w*1.4)*tip*.7, Math.sin(an + w*1.4)*tip*.7], [0, 0], 8).slice(1)];
      const p = pb_path(pts);
      pb_wash(c, p, a, .25, r, s*.035);
      pb_trek(c, pts.slice(1, -1), (rr === 1 ? 2.1 : 1.7)*gw, r, .85);
      if (rr === 1) pb_trek(c, [[Math.cos(an)*tip*.3, Math.sin(an)*tip*.3], [Math.cos(an)*tip*.62, Math.sin(an)*tip*.62]], 1.2*gw, r, .55);
    }
  }
  c.fillStyle = pb_rgba(pb_D.mid, .75); c.beginPath(); c.arc(0, 0, s*.2, 0, Math.PI*2); c.fill();
  c.fillStyle = pb_rgba(pb_D.line, .95);
  for (let i = 0; i < 9; i++){ const a = r()*6.283, d = s*.13*Math.sqrt(r()); c.beginPath(); c.arc(Math.cos(a)*d, Math.sin(a)*d, s*.028*(.7 + .6*r())*gw, 0, Math.PI*2); c.fill(); }
  for (let i = 0; i < 14; i++){ const a = i/14*6.283 + ph; c.beginPath(); c.arc(Math.cos(a)*s*.26, Math.sin(a)*s*.26, s*.018*gw, 0, Math.PI*2); c.fill(); }
}
// a small five-petal blossom
function pb_blossom(c, s, r, gw){
  const ph = r()*6.283;
  for (let i = 0; i < 5; i++){
    const a = ph + i/5*Math.PI*2, cx = Math.cos(a)*s*.5, cy = Math.sin(a)*s*.5, pr = s*.42;
    const pts = []; for (let k = 0; k <= 18; k++){ const b = a + Math.PI*(.62 + 1.76*k/18); pts.push([cx + Math.cos(b)*pr*(1 + .1*Math.sin(k*1.3)), cy + Math.sin(b)*pr]); }
    const p = pb_path([[0, 0], ...pts]);
    pb_wash(c, p, .42, .26, r, s*.05); pb_trek(c, pts, 1.6*gw, r, .85);
  }
  c.fillStyle = pb_rgba(pb_D.line, .9); c.beginPath(); c.arc(0, 0, s*.16, 0, Math.PI*2); c.fill();
}
// a bud: a closed teardrop on its calyx, pointing along -y
function pb_bud(c, s, r, gw){
  const pts = [...pb_bz([0, 0], [-s*.5, -s*.2], [-s*.25, -s*.9], [0, -s*1.05], 10), ...pb_bz([0, -s*1.05], [s*.25, -s*.9], [s*.5, -s*.2], [0, 0], 10).slice(1)];
  pb_wash(c, pb_path(pts), .6, .35, r, s*.06); pb_trek(c, pts, 2*gw, r);
  pb_trek(c, pb_bz([0, -s*.1], [-s*.1, -s*.4], [-s*.05, -s*.7], [0, -s*.95], 6), 1.3*gw, r, .6);
  for (const sg of [-1, 1]) pb_trek(c, pb_bz([0, s*.05], [sg*s*.2, -s*.05], [sg*s*.3, -s*.2], [sg*s*.26, -s*.38], 6), 1.8*gw, r);
}
// a bird, facing +x, centred near (0,0); perched (wings folded) or flying (wings raised)
function pb_bird(c, s, r, gw, flying){
  const body = [...pb_bz([s*.55, -s*.12], [s*.35, s*.32], [-s*.35, s*.32], [-s*.62, s*.02], 14), ...pb_bz([-s*.62, s*.02], [-s*.3, -s*.18], [s*.2, -s*.32], [s*.55, -s*.12], 14).slice(1)];
  // tail: three long feathers
  for (let i = 0; i < 3; i++){
    const a = .25 - i*.18, pts = pb_bz([-s*.5, s*.04], [-s*.8, s*(.1 + a*.4)], [-s*1.05, s*(.2 + a)], [-s*(1.25 + .1*i), s*(.25 + a*1.2)], 10);
    const f = [...pts, ...pb_bz(pts[10], [-s*1.0, s*(.12 + a)], [-s*.75, s*(.02 + a*.3)], [-s*.48, -s*.04], 10).slice(1)];
    pb_wash(c, pb_path(f), .32, .22, r, s*.03); pb_trek(c, pts, 1.8*gw, r);
  }
  const bp = pb_path(body);
  pb_wash(c, bp, .3, .26, r, s*.04);
  // breast speckles
  c.save(); c.clip(bp); c.fillStyle = pb_rgba(pb_D.mid, .55);
  for (let i = 0; i < 22; i++){ const x = (r() - .3)*s*.8, y = s*(.02 + r()*.26); c.beginPath(); c.ellipse(x, y, s*.03, s*.018, .4, 0, Math.PI*2); c.fill(); }
  c.restore();
  pb_trek(c, body, 2.4*gw, r);
  // head, eye and beak
  const hx = s*.58, hy = -s*.2, hr = s*.2;
  const head = []; for (let k = 0; k <= 20; k++){ const a = k/20*Math.PI*2; head.push([hx + Math.cos(a)*hr, hy + Math.sin(a)*hr*.92]); }
  pb_wash(c, pb_path(head), .3, .22, r, s*.03); pb_trek(c, head, 2.2*gw, r);
  c.fillStyle = pb_rgba(pb_D.line, .95); c.beginPath(); c.arc(hx + hr*.3, hy - hr*.2, s*.035, 0, Math.PI*2); c.fill();
  const beak = [[hx + hr*.88, hy - hr*.25], [hx + hr*1.9, hy + hr*.05], [hx + hr*.9, hy + hr*.3]];
  c.fillStyle = pb_rgba(pb_D.mid, .8); c.beginPath(); beak.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
  // wing
  if (flying){
    for (const [sg, a] of [[1, .9], [-1, .6]]){
      const root = [s*.05, -s*.12], tip = [-s*.15 + sg*s*.15, -s*(1.0 + .2*sg)];
      const top = pb_bz(root, [s*.25, -s*.6], [tip[0] + s*.3, tip[1] - s*.05], tip, 12);
      const bot = pb_bz(tip, [tip[0] - s*.05, tip[1] + s*.35], [-s*.35, -s*.35], [-s*.2, -s*.05], 12);
      const p = pb_path([...top, ...bot.slice(1)]);
      pb_wash(c, p, .38 + .2*a, .32, r, s*.04); pb_trek(c, top, 2.2*gw, r); pb_trek(c, bot, 1.6*gw, r, .8);
      for (let i = 1; i < 5; i++){ const q = bot[i*2]; pb_trek(c, [q, [q[0] + (top[i*2 + 2][0] - q[0])*.6, q[1] + (top[i*2 + 2][1] - q[1])*.6]], 1.2*gw, r, .65); }
    }
  } else {
    const top = pb_bz([s*.4, -s*.15], [s*.1, -s*.3], [-s*.4, -s*.2], [-s*.72, s*.08], 12);
    const bot = pb_bz([-s*.72, s*.08], [-s*.35, s*.18], [s*.1, s*.15], [s*.4, -s*.15], 12);
    const p = pb_path([...top, ...bot.slice(1)]);
    pb_wash(c, p, .58, .32, r, s*.04); pb_trek(c, top, 2.2*gw, r); pb_trek(c, bot, 1.6*gw, r, .8);
    for (let i = 1; i < 5; i++){ const q = top[i*2 + 2]; pb_trek(c, [q, [q[0] + s*.12, q[1] + s*.16]], 1.2*gw, r, .65); }
  }
  // legs when perched
  if (!flying){ c.fillStyle = pb_rgba(pb_D.line, .9); for (const x of [s*.05, -s*.12]) pb_brush(c, [[x, s*.24], [x - s*.04, s*.42]], 2*gw, () => 1); }
}
// a curled tendril
function pb_tendril(c, len, dir, r, gw){
  const pts = []; let x = 0, y = 0, a = 0, k = .004*dir;
  for (let i = 0; i < 40; i++){ pts.push([x, y]); const s = i/40; a += (k + dir*.09*s*s*s)*len/40*(1 + s*2); x += Math.cos(a)*len/40; y += Math.sin(a)*len/40; }
  c.fillStyle = pb_rgba(pb_D.line, .85); pb_brush(c, pts, 2*gw, s => 1 - .75*s);
}
// fillers for the open ground: a cluster of berries, a sprig of tiny leaves, a butterfly, grass dashes
function pb_filler(c, kind, s, r, gw){
  if (kind === 0){
    const n = 3 + Math.floor(r()*4);
    for (let i = 0; i < n; i++){ const a = r()*6.283, d = s*.3*Math.sqrt(r()), x = Math.cos(a)*d, y = Math.sin(a)*d, rr = s*(.07 + .05*r());
      c.fillStyle = pb_rgba(pb_D.wash, .45); c.beginPath(); c.arc(x, y, rr, 0, Math.PI*2); c.fill();
      c.fillStyle = pb_rgba(pb_D.line, .9); c.beginPath(); c.arc(x - rr*.25, y - rr*.25, rr*.35, 0, Math.PI*2); c.fill(); }
  } else if (kind === 1){
    const stem = pb_bz([0, s*.5], [s*.15, s*.1], [-s*.1, -s*.2], [s*.05, -s*.55], 12);
    c.fillStyle = pb_rgba(pb_D.line, .85); pb_brush(c, stem, 2.2*gw, q => 1 - .7*q);
    for (let i = 2; i < 12; i += 3){
      const p = stem[i], sg = i % 2 ? 1 : -1;
      c.save(); c.translate(p[0], p[1]); c.rotate(-Math.PI/2 + sg*(.7 + .3*r())); pb_leaf(c, s*.32, s*.1, (r() - .5)*.5, r, gw*.8); c.restore();
    }
  } else if (kind === 2){
    for (const sg of [-1, 1]){
      for (const [a, w] of [[-.55, .55], [.5, .38]]){
        const pts = []; for (let k = 0; k <= 16; k++){ const b = k/16*Math.PI*2; pts.push([sg*(s*w*.55 + Math.cos(b)*s*w*.5), Math.sin(a)*s*w*.6 + Math.sin(b)*s*w*.4]); }
        pb_wash(c, pb_path(pts), .3, .28, r, s*.03); pb_trek(c, pts, 1.5*gw, r, .85);
      }
    }
    c.fillStyle = pb_rgba(pb_D.line, .95); pb_brush(c, [[0, -s*.28], [0, s*.3]], 3*gw, q => 1 - .5*q);
    pb_brush(c, pb_bz([0, -s*.28], [-s*.05, -s*.4], [-s*.15, -s*.5], [-s*.2, -s*.55], 5), 1.1*gw, () => 1);
    pb_brush(c, pb_bz([0, -s*.28], [s*.05, -s*.4], [s*.15, -s*.5], [s*.2, -s*.55], 5), 1.1*gw, () => 1);
  } else {
    c.fillStyle = pb_rgba(pb_D.line, .7);
    for (let i = 0; i < 7; i++){ const x = (i - 3)*s*.14 + (r() - .5)*s*.05, hh = s*(.15 + .25*r()), lean = (r() - .5)*s*.15;
      pb_brush(c, pb_bz([x, 0], [x + lean*.3, -hh*.4], [x + lean*.7, -hh*.8], [x + lean, -hh], 6), 1.8*gw, q => 1 - .8*q); }
  }
}
PAT_NEW.delft = {
  size:2048, own:true, medium:'esmalte', escala:[24, 80, 44], densidad:50, grosor:45, angulo:true,
  draw(c, h, S, t){
    const k = S/2048*1.5, gw = lerp(.8, 2, t.grosor/100)*k, G = 32, cs = S/G, occ = new Float32Array(G*G);
    c.lineCap = c.lineJoin = 'round';
    const mark = (x, y, rad) => {
      const i0 = Math.floor((x - rad)/cs), i1 = Math.floor((x + rad)/cs), j0 = Math.floor((y - rad)/cs), j1 = Math.floor((y + rad)/cs);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) occ[(((j % G) + G) % G)*G + ((i % G) + G) % G] = 1;
    };
    const busy = (x, y) => occ[(((Math.floor(y/cs) % G) + G) % G)*G + ((Math.floor(x/cs) % G) + G) % G];
    // a painted item at (x,y), turned by a, drawn on every copy that touches the tile
    // every copy gets the same random stream, so the copies on either side of an edge match stroke for stroke
    const item = (r, x, y, a, ext, fn) => { const sd = 1 + Math.floor(r()*4294967000);
      pb_wrap(c, S, x - ext, y - ext, x + ext, y + ext, cc => { cc.translate(x, y); cc.rotate(a); fn(cc, rng(sd)); }); };
    // birds come first and always in the same places: one perched, one in flight
    const rb = rng(55);
    [[.27, .3, false], [.74, .78, true]].forEach(([u, v, fl], i) => {
      const x = u*S, y = v*S, s = (120 + 30*rb())*k, a = (rb() - .5)*.3, flip = i ? -1 : 1;
      item(rb, x, y, a, s*1.6, (cc, q) => { cc.scale(flip, 1); pb_bird(cc, s, q, gw, fl); });
      mark(x, y, s*1.15);
      if (!fl){   // its branch
        const br = pb_bz([x - s*1.3, y + s*.62], [x - s*.4, y + s*.38], [x + s*.4, y + s*.52], [x + s*1.4, y + s*.3], 16);
        pb_wrap(c, S, x - s*1.5, y, x + s*1.5, y + s, cc => { cc.fillStyle = pb_rgba(pb_D.line, .9); pb_brush(cc, br, 7*gw, q => .5 + .5*Math.sin(Math.PI*q)); });
        item(rb, x + s*1.25, y + s*.32, -.4, s*.8, (cc, q) => pb_leaf(cc, s*.55, s*.18, .2, q, gw));
        item(rb, x - s*1.1, y + s*.58, Math.PI + .5, s*.8, (cc, q) => pb_leaf(cc, s*.5, s*.16, -.2, q, gw));
      }
    });
    // vines: each one grows from its own seed, steering clear of what is already painted
    const nv = Math.round(lerp(4, 18, t.densidad/100));
    for (let v = 0; v < nv; v++){
      const r = rng(1009 + 7919*v);
      let x = 0, y = 0, best = -1;
      for (let i = 0; i < 16; i++){ const cx = r()*S, cy = r()*S; let free = 0;
        for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) free += busy(cx + di*cs, cy + dj*cs) ? 0 : 1;
        if (free > best){ best = free; x = cx; y = cy; } }
      let a = r()*6.283, kap = 0;
      const len = S*(.24 + .18*r())*(v < 3 ? 1.15 : .85), step = 7*k, pts = [];
      for (let d = 0; d < len; d += step){
        pts.push([x, y]); mark(x, y, cs*.7);
        kap += (r() - .5)*.0024/k; kap = Math.max(-.0095/k, Math.min(.0095/k, kap));
        // look ahead both ways and lean toward the emptier side
        const la = 90*k, l = busy(x + Math.cos(a - .5)*la, y + Math.sin(a - .5)*la), rr = busy(x + Math.cos(a + .5)*la, y + Math.sin(a + .5)*la);
        if (d > 60*k && l !== rr) kap += (l ? 1 : -1)*.0012/k;
        a += kap*step; x += Math.cos(a)*step; y += Math.sin(a)*step;
      }
      let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const [px, py] of pts){ bx0 = Math.min(bx0, px); by0 = Math.min(by0, py); bx1 = Math.max(bx1, px); by1 = Math.max(by1, py); }
      const sw = (v < 3 ? 8 : 6)*gw;
      // along the stem: leaves on alternate sides, now and then a tendril or a bud on a short stalk
      let side = r() < .5 ? 1 : -1;
      const tipKind = v % 3, n = pts.length;
      for (let i = Math.floor(8 + r()*6); i < n - 10; i += Math.floor(9 + r()*7)){
        const p = pts[i], q = pts[i + 1], ta = Math.atan2(q[1] - p[1], q[0] - p[0]); side = -side;
        const ll = (70 + 55*r())*k*(1 - .35*i/n);
        if (r() < .12){ item(r, p[0], p[1], ta + side*1.1, 120*k, (cc, q) => pb_tendril(cc, 70*k + 40*q()*k, side, q, gw)); continue; }
        if (r() < .1){
          const sa = ta + side*(.9 + .4*r()), L2 = 50*k, ex = p[0] + Math.cos(sa)*L2, ey = p[1] + Math.sin(sa)*L2;
          pb_wrap(c, S, p[0] - 60*k, p[1] - 60*k, p[0] + 60*k, p[1] + 60*k, cc => { cc.fillStyle = pb_rgba(pb_D.line, .9); pb_brush(cc, [[p[0], p[1]], [(p[0] + ex)/2 + side*6*k, (p[1] + ey)/2], [ex, ey]], 3*gw, s => 1 - .4*s); });
          item(r, ex, ey, sa + Math.PI/2, 80*k, (cc, q) => pb_bud(cc, (34 + 14*q())*k, q, gw)); mark(ex, ey, 40*k); continue;
        }
        item(r, p[0], p[1], ta + side*(.55 + .45*r()), ll*1.2, (cc, q) => pb_leaf(cc, ll, ll*(.28 + .08*q()), (q() - .5)*.6, q, gw));
        mark(p[0] + Math.cos(ta + side*.8)*ll*.5, p[1] + Math.sin(ta + side*.8)*ll*.5, ll*.5);
      }
      // the stem itself, over the leaf bases
      pb_wrap(c, S, bx0 - 20, by0 - 20, bx1 + 20, by1 + 20, cc => { cc.fillStyle = pb_rgba(pb_D.line, .92); pb_brush(cc, pts, sw, s => (.3 + .7*Math.min(1, s*7))*(1 - .72*s)*(.85 + .15*Math.sin(s*23))); });
      // the flower at its tip
      const e = pts[n - 1], e2 = pts[n - 4], ea = Math.atan2(e[1] - e2[1], e[0] - e2[0]);
      const fs = (v < 3 ? 105 : 78)*k*(.9 + .25*r());
      if (tipKind === 0) item(r, e[0], e[1], ea + Math.PI/2, fs*1.4, (cc, q) => pb_tulip(cc, fs, q, gw));
      else if (tipKind === 1) item(r, e[0], e[1], r()*6.28, fs*1.2, (cc, q) => pb_rosette(cc, fs, q, gw));
      else item(r, e[0], e[1], r()*6.28, fs*1.1, (cc, q) => pb_blossom(cc, fs*.7, q, gw));
      mark(e[0], e[1], fs*1.1);
      // and sometimes a second flower partway along, on a short stalk
      if (n > 40 && r() < .6){
        const p = pts[Math.floor(n*.45)], q = pts[Math.floor(n*.45) + 1], sa = Math.atan2(q[1] - p[1], q[0] - p[0]) + side*1.2;
        const L2 = 70*k, ex = p[0] + Math.cos(sa)*L2, ey = p[1] + Math.sin(sa)*L2;
        pb_wrap(c, S, p[0] - 90*k, p[1] - 90*k, p[0] + 90*k, p[1] + 90*k, cc => { cc.fillStyle = pb_rgba(pb_D.line, .9); pb_brush(cc, pb_bz([p[0], p[1]], [p[0] + Math.cos(sa - .4*side)*L2*.5, p[1] + Math.sin(sa - .4*side)*L2*.5], [ex - Math.cos(sa)*10*k, ey - Math.sin(sa)*10*k], [ex, ey], 8), 4*gw, s => 1 - .4*s); });
        item(r, ex, ey, r()*6.28, 70*k, (cc, q) => pb_blossom(cc, 40*k, q, gw)); mark(ex, ey, 45*k);
      }
    }
    // fillers in the open ground, from emptiest outward; more with density
    const rf = rng(4711), nf = Math.round(lerp(4, 34, t.densidad/100)), cand = [];
    for (let i = 0; i < 160; i++) cand.push([rf()*S, rf()*S, rf(), rf()]);
    let placed = 0;
    for (const [x, y, ka, kb] of cand){
      if (placed >= nf) break;
      let free = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) free += busy(x + di*cs, y + dj*cs) ? 0 : 1;
      if (free < 8) continue;
      const kind = ka < .3 ? 0 : ka < .78 ? 1 : 2, s = (kind === 2 ? 60 : 80)*k*(.8 + .4*kb);
      item(rf, x, y, (kb - .5)*1.6, s*1.2, (cc, q) => pb_filler(cc, kind, s, q, gw));
      mark(x, y, s*.8); placed++;
    }
  }
};
// drawn pixel by pixel, the same picture at any size (lores: their drafts are drawn at 512)
PAT_NEW.opart.pixels = PAT_NEW.suminagashi.pixels = true;
PAT_NEW.opart.lores = PAT_NEW.suminagashi.lores = true;
// Some fields depend on nothing the visitor picks and take up to a second on a phone: the Suminagashi water and the
// cells of the mapped materials (char, concrete, copper). Workers trace them once the page is idle (their thumbnails
// ask for them), one at a time, so they never hold up the page. Each worker is built from the functions' own source,
// like detailReady. If a field is needed before its worker is done (the print or the material chosen on the 3D, a
// shared design), the page traces it itself, as before.
let workQ = Promise.resolve();
function traceInWorker(src, ok){
  const run = () => new Promise(done => {
    let w = null, url = null, end = false;
    const finish = v => { if (end) return; end = true; if (w) w.terminate(); if (url) URL.revokeObjectURL(url); done(v); };
    try {
      url = URL.createObjectURL(new Blob([src + '\npostMessage(out, Object.values(out).filter(v => ArrayBuffer.isView(v)).map(v => v.buffer));'], {type: 'text/javascript'}));
      w = new Worker(url);
      w.onmessage = ev => finish(ok(ev.data) ? ev.data : null);
      w.onerror = () => finish(null);
      setTimeout(() => finish(null), 20000);
    } catch { finish(null); }
  });
  const job = workQ.then(run);
  workQ = job;
  return job;
}
let sumiAsk = null, sumiSettled = false;
function sumiFieldAsync(){
  const E = PAT_NEW.suminagashi;
  return sumiAsk || (sumiAsk = (E._f ? Promise.resolve(null)
    : traceInWorker(`${[rng, pb_sumiField].join('\n')}\nconst out = pb_sumiField();`, f => f && f.ID instanceof Int8Array && f.ID.length === f.n*f.n && f.SV.length === f.n*f.n))
    .then(f => { if (f && !E._f) E._f = f; sumiSettled = true; }));
}
const sumiWaits = () => !PAT_NEW.suminagashi._f && !sumiSettled;
/* ---- printed interventions A ---- */
/* ---- printed interventions A (Pintura gestual, Wildstyle, Sticker bomb, Décollage, Puntillismo) ---- */
/* ================= new printed patterns, part A: pollock, grafiti, stickers, decollage, puntillismo =================
   Each entry draws one seamless square tile (color + alpha = where the medium lands) and its height map (white = the
   thickest point of that medium). Everything is seeded, and the marks come in a fixed order, so densidad only adds or
   takes away marks and grosor only resizes them: the composition itself stays put. */

function pa_clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
// the page's rng with its seed scrambled first: plain LCG seeds in a row give first values in a row (marks lined up)
function pa_rng(seed){
  let h = seed >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
  const r = rng(h || 1); r(); return r;
}
// the tile copies a box (x0,y0)-(x1,y1) needs, so whatever crosses an edge comes back in on the other side
function pa_offs(S, x0, y0, x1, y1){
  const o = [];
  for (let i = -1; i <= 1; i++){
    const ox = i*S; if (x1 + ox < 0 || x0 + ox > S) continue;
    for (let j = -1; j <= 1; j++){ const oy = j*S; if (y1 + oy < 0 || y0 + oy > S) continue; o.push([ox, oy]); }
  }
  return o;
}
function pa_bbox(P){
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of P){ if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  return [x0, y0, x1, y1];
}
// tileable value noise on a gx×gy lattice, smoothstepped; f(u, v) repeats every 1 in u and v
function pa_noise(gx, gy, seed){
  const r = pa_rng(seed), a = new Float32Array(gx*gy);
  for (let i = 0; i < a.length; i++) a[i] = r();
  return (u, v) => {
    const fx = (u - Math.floor(u))*gx, fy = (v - Math.floor(v))*gy, x0 = Math.floor(fx) % gx, y0 = Math.floor(fy) % gy;
    const tx = fx - Math.floor(fx), ty = fy - Math.floor(fy), sx = tx*tx*(3 - 2*tx), sy = ty*ty*(3 - 2*ty);
    const x1 = (x0 + 1) % gx, y1 = (y0 + 1) % gy, A = a[y0*gx + x0], B = a[y0*gx + x1], C = a[y1*gx + x0], D = a[y1*gx + x1];
    return A + (B - A)*sx + (C - A + (D - C - B + A)*sx)*sy;
  };
}
function pa_fbm(gx, gy, oct, seed){
  const fs = []; for (let o = 0; o < oct; o++) fs.push(pa_noise(gx << o, gy << o, seed + 101*o));
  return (u, v) => { let s = 0, w = 1, n = 0; for (const f of fs){ s += f(u, v)*w; n += w; w *= .5; } return s/n; };
}
// a field sampled on an n×n grid, as a Float32Array (tileable if f is)
function pa_grid(n, f){ const a = new Float32Array(n*n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y*n + x] = f(x/n, y/n); return a; }
// the same as pa_grid(n, pa_fbm(gx, gy, oct, seed)), octave by octave over whole rows: several times faster
function pa_vgrid(n, gx, gy, oct, seed){
  const out = new Float32Array(n*n), X0 = new Int32Array(n), X1 = new Int32Array(n), SX = new Float32Array(n); let ws = 0, w = 1;
  for (let o = 0; o < oct; o++){
    const lx = gx << o, ly = gy << o, r = pa_rng(seed + 101*o), L = new Float32Array(lx*ly);
    for (let i = 0; i < L.length; i++) L[i] = r();
    for (let x = 0; x < n; x++){ const fx = x/n*lx, x0 = Math.floor(fx), t = fx - x0; X0[x] = x0 % lx; X1[x] = (x0 + 1) % lx; SX[x] = t*t*(3 - 2*t); }
    for (let y = 0; y < n; y++){
      const fy = y/n*ly, y0 = Math.floor(fy), t = fy - y0, sy = t*t*(3 - 2*t), ra = (y0 % ly)*lx, rb = ((y0 + 1) % ly)*lx, row = y*n;
      for (let x = 0; x < n; x++){
        const a = L[ra + X0[x]], b = L[ra + X1[x]], c = L[rb + X0[x]], d = L[rb + X1[x]], s = SX[x], top = a + (b - a)*s;
        out[row + x] += (top + (c + (d - c)*s - top)*sy)*w;
      }
    }
    ws += w; w *= .5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= ws;
  return out;
}
function pa_path(c, P, close){ c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); if (close) c.closePath(); }
// a smooth closed shape through the midpoints of the points
function pa_blob(c, P){
  const n = P.length; c.beginPath(); c.moveTo((P[n - 1][0] + P[0][0])/2, (P[n - 1][1] + P[0][1])/2);
  for (let i = 0; i < n; i++){ const q = P[(i + 1) % n]; c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + q[0])/2, (P[i][1] + q[1])/2); }
  c.closePath();
}
// n points around an rx×ry ellipse with jittered radius and angle
function pa_irregular(r, n, rx, ry, j){
  const P = [], ph = r()*Math.PI*2;
  for (let k = 0; k < n; k++){ const a = ph + (k + (r() - .5)*j)/n*Math.PI*2, q = 1 + (r() - .5)*2*j; P.push([Math.cos(a)*rx*q, Math.sin(a)*ry*q]); }
  return P;
}
// the outline of a polyline whose width changes point by point ([x, y, w] each)
function pa_ribbon(seg){
  const n = seg.length, L = [], R = [];
  for (let i = 0; i < n; i++){
    const p = seg[Math.max(0, i - 1)], q = seg[Math.min(n - 1, i + 1)];
    let dx = q[0] - p[0], dy = q[1] - p[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = seg[i][2]/2; L.push([seg[i][0] - dy*w, seg[i][1] + dx*w]); R.push([seg[i][0] + dy*w, seg[i][1] - dx*w]);
  }
  return L.concat(R.reverse());
}
// a handful of irregular unit shapes (about 1 long on x, 1 wide on y), to stamp brush dabs and paint drops
function pa_unitShapes(seed, n, pts, j, taper){
  const r = pa_rng(seed), out = [];
  for (let i = 0; i < n; i++){
    const P = pa_irregular(r, pts, .5, .5, j);
    if (taper) for (const p of P) if (p[0] > 0) p[1] *= 1 - taper*p[0]*2*r();
    const path = new Path2D(), m = P.length;
    path.moveTo((P[m - 1][0] + P[0][0])/2, (P[m - 1][1] + P[0][1])/2);
    for (let k = 0; k < m; k++){ const q = P[(k + 1) % m]; path.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + q[0])/2, (P[k][1] + q[1])/2); }
    path.closePath(); out.push(path);
  }
  return out;
}
function pa_gray(v){ const g = Math.round(pa_clamp(v, 0, 255)); return `rgb(${g},${g},${g})`; }
function pa_canvas(w, h){ const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; }

/* ---------- 01 Action painting — Pintura gestual ----------
   Enamel poured and flung, layer by layer: long skeins that swell into pools where the hand slowed and thin to
   filaments where it sped up, breaking into beads; dribbled lines; and drops flung off the stick, elongated by
   their speed. No centre, no circles: every mark comes out of a gesture. */
function pa_pollockSkein(c, h, S, k, g, r, col, kind){
  const fil = kind === 'fil', drib = kind === 'drib';
  let x = r()*S, y = r()*S, a = r()*Math.PI*2, om = 0, omT = 0, hold = 0, v = fil ? lerp(9, 15, r()) : lerp(4, 11, r()), vT = v;
  const steps = Math.round(fil ? lerp(140, 320, r()) : lerp(80, 240, r()));
  const wb = (fil ? lerp(.8, 2.6, r())*(.75 + .7*g) : drib ? lerp(3, 8, r())*(.6 + .8*g) : lerp(4, 17, g)*lerp(.45, 1.45, r())*(r() < .14 ? 1.7 : 1))*k;
  const segs = [], pools = []; let seg = [];
  for (let s = 0; s < steps; s++){
    // the arm sweeps in long arcs that change their bend now and then; a quick hook slows the hand down
    if (--hold <= 0){
      omT = (r() - .5)*(fil ? .045 : .07); vT = fil ? lerp(8, 15, r()) : lerp(3.5, 13, r()); hold = 18 + Math.floor(r()*50);
      if (r() < (fil ? .06 : .16)){ omT = (r() < .5 ? -1 : 1)*lerp(.07, .14, r()); hold = Math.round(lerp(1.2, 3.2, r())/Math.abs(omT)); vT = fil ? 6 : lerp(1.6, 4, r()); }
    }
    om += (omT - om)*.12 + (r() - .5)*.012; a += om;
    v = pa_clamp(v + (vT - v)*.1 + (r() - .5)*(fil ? .8 : 1.3), fil ? 5 : 1.4, 16);
    x += Math.cos(a)*v*1.15*k; y += Math.sin(a)*v*1.15*k;
    const sp = (v - 1.4)/14.6;
    let w = fil ? wb*(.55 + .45*(1 - sp) + .35*r()) : wb*(.14 + 2*Math.pow(1 - sp, 2.4))*(.85 + .3*r());
    w *= .2 + .8*Math.min(1, s/7, (steps - 1 - s)/11);
    seg.push([x, y, w]);
    if (!fil && !drib && sp < .1 && r() < .07) pools.push([x, y, a, w*lerp(.7, 1.3, r()), Math.floor(r()*1e9)]);
    // the stream breaks now and then, more often where it runs thin
    if (r() < (fil ? .007 : .004) + (w < 1.3*k ? .035 : 0)){
      if (seg.length > 1) segs.push(seg); seg = [];
      const gap = 1 + Math.floor(r()*5);
      for (let q = 0; q < gap; q++){ x += Math.cos(a)*v*1.15*k; y += Math.sin(a)*v*1.15*k; }
    }
  }
  if (seg.length > 1) segs.push(seg);
  const hv = pa_gray(fil ? 22 : drib ? 70 : 24 + 6.5*wb/k);
  if (drib){
    // dribbled: the paint falls in beads strung along the path
    const shapes = pa_unitShapes(911, 12, 8, .35, .3);
    for (const sg of segs) for (let i = 0; i < sg.length; i += 2 + Math.floor(r()*3)){
      const [px, py, w] = sg[i], q = sg[Math.min(sg.length - 1, i + 1)], an = Math.atan2(q[1] - py, q[0] - px);
      const L = w*lerp(1.2, 2.8, r()), W = w*lerp(.6, 1.1, r()), sh = shapes[Math.floor(r()*shapes.length)], R = L;
      for (const [ox, oy] of pa_offs(S, px - R, py - R, px + R, py + R)){
        for (const [ctx, st] of [[c, col], [h, hv]]){
          ctx.setTransform(Math.cos(an)*L, Math.sin(an)*L, -Math.sin(an)*W, Math.cos(an)*W, px + ox, py + oy);
          ctx.fillStyle = st; ctx.fill(sh);
        }
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0); h.setTransform(1, 0, 0, 1, 0, 0);
    return;
  }
  for (const sg of segs){
    const P = pa_ribbon(sg), [x0, y0, x1, y1] = pa_bbox(P);
    for (const [ox, oy] of pa_offs(S, x0, y0, x1, y1)){
      c.save(); c.translate(ox, oy); c.fillStyle = col; pa_path(c, P, true); c.fill();
      // round off the ends where the stream broke
      for (const e of [sg[0], sg[sg.length - 1]]) if (e[2] > 1.5*k){ c.beginPath(); c.arc(e[0], e[1], e[2]*.5, 0, Math.PI*2); c.fill(); }
      c.restore();
      h.save(); h.translate(ox, oy); h.fillStyle = hv; pa_path(h, P, true); h.fill(); h.restore();
    }
  }
  for (const [px, py, an, w, sd] of pools){
    // a pool where the hand slowed: an irregular puddle along the line, not a disc
    const rr = pa_rng(sd), P = pa_irregular(rr, 9, w*lerp(1.4, 2.6, rr()), w*lerp(.7, 1.1, rr()), .22)
      .map(([u, q]) => [px + u*Math.cos(an) - q*Math.sin(an), py + u*Math.sin(an) + q*Math.cos(an)]);
    const [x0, y0, x1, y1] = pa_bbox(P);
    for (const [ox, oy] of pa_offs(S, x0, y0, x1, y1)){
      c.save(); c.translate(ox, oy); c.fillStyle = col; pa_blob(c, P); c.fill(); c.restore();
      h.save(); h.translate(ox, oy); h.fillStyle = pa_gray(95); pa_blob(h, P); h.fill(); h.restore();
    }
  }
}
function pa_pollockFling(c, h, S, k, g, r, col, shapes){
  // drops thrown off the stick: they leave in one direction, the far ones smaller and stretched by their speed
  const x = r()*S, y = r()*S, th = r()*Math.PI*2, n = 8 + Math.floor(r()*30), reach = S*lerp(.06, .2, r()), wb = lerp(3, 10, g)*k;
  for (let i = 0; i < n; i++){
    const f = Math.pow(r(), 1.3), an = th + (r() - .5)*(.9 - .5*f), dist = f*reach;
    const px = x + Math.cos(an)*dist, py = y + Math.sin(an)*dist;
    const sz = wb*(.18 + 1.6*Math.pow(r(), 3.2))*(1.1 - .6*f), el = 1 + (1.2 + 2.5*r())*f;
    const sh = shapes[Math.floor(r()*shapes.length)], L = sz*el, W = sz, R = L;
    for (const [ox, oy] of pa_offs(S, px - R, py - R, px + R, py + R)){
      c.setTransform(Math.cos(an)*L, Math.sin(an)*L, -Math.sin(an)*W, Math.cos(an)*W, px + ox, py + oy); c.fillStyle = col; c.fill(sh);
      h.setTransform(Math.cos(an)*L, Math.sin(an)*L, -Math.sin(an)*W, Math.cos(an)*W, px + ox, py + oy); h.fillStyle = pa_gray(30 + 10*sz/k); h.fill(sh);
    }
  }
  c.setTransform(1, 0, 0, 1, 0, 0); h.setTransform(1, 0, 0, 1, 0, 0);
}
PAT_NEW.pollock = {
  size: 2048, own: true, medium: 'pintura', escala: [25, 90, 55], densidad: 66, grosor: 45, angulo: true,
  draw(c, h, S, t){
    const d = t.densidad/100, g = t.grosor/100, k = S/2048;
    const BK = ['#141311', '#211e1a'], WH = ['#f2eee4', '#e6dfcf'], RD = ['#be2b1f', '#a3241b'], YE = ['#e8b927', '#d29f1e'], BL = ['#1f4a98', '#2c5fae'];
    // the pour, layer over layer: [paint, how much of it, gesture]
    const LAY = [[BK, 1.2, 'skein'], [WH, 1, 'skein'], [YE, .55, 'skein'], [BK, 1, 'fil'], [RD, .45, 'skein'], [BL, .45, 'skein'],
      [WH, 1, 'fil'], [BK, .8, 'skein'], [YE, .5, 'fil'], [BK, .6, 'drib'], [RD, .5, 'fil'], [BL, .4, 'fil'], [WH, .5, 'skein'], [WH, .35, 'drib'], [BK, .9, 'fil']];
    const drops = pa_unitShapes(4711, 16, 9, .3, .45);
    h.save(); h.globalCompositeOperation = 'lighter';
    LAY.forEach(([pal, amt, kind], li) => {
      const n = Math.round(16*amt*(.12 + .88*d));
      for (let j = 0; j < n; j++){ const r = pa_rng(7919*(li + 1) + 104729*j + 13); pa_pollockSkein(c, h, S, k, g, r, pal[r() < .7 ? 0 : 1], kind); }
      const nf = Math.round((1 + 4*d)*amt);
      for (let j = 0; j < nf; j++){ const r = pa_rng(15485863 + 31337*li + 7*j); pa_pollockFling(c, h, S, k, g, r, pal[0], drops); }
    });
    h.restore();
  }
};

/* ---------- 02 Wildstyle — Graffiti ----------
   Pieces of abstract letters built here from bars: leaning, overlapping and locked into each other, with arrows,
   spikes and a swoosh, a thick outline, a 3D block, an outer line, sprayed fills with highlights, drips and mist.
   On the denser settings the pieces sit on sprayed background clouds, so the wall reads as one continuous piece. */
function pa_glyphs(){
  return [
    [[[0, 1], [.42, 0], [.58, 0], [1, 1]], [[.2, .62], [.82, .62]]],
    [[[0, 0], [0, 1]], [[0, 0], [.75, 0], [.95, .22], [.7, .47], [0, .47]], [[.7, .47], [1, .74], [.8, 1], [0, 1]]],
    [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, .5], [.75, .5]]],
    [[[0, 0], [0, 1]], [[1, 0], [.06, .56]], [[.35, .4], [1, 1]]],
    [[[0, 1], [0, 0], [.5, .6], [1, 0], [1, 1]]],
    [[[0, 1], [0, 0], [1, 1], [1, 0]]],
    [[[0, 1], [0, 0], [.85, 0], [1, .25], [.8, .5], [0, .5]], [[.42, .5], [1, 1]]],
    [[[1, .08], [.15, 0], [0, .4], [1, .58], [.85, 1], [0, .92]]],
    [[[0, 0], [1, 0]], [[.5, 0], [.5, 1]]],
    [[[0, 0], [.25, 1], [.5, .42], [.75, 1], [1, 0]]],
    [[[0, 0], [1, 1]], [[1, 0], [0, 1]]],
    [[[0, 0], [1, 0], [0, 1], [1, 1]]],
    [[[.35, 0], [0, 0], [0, 1], [1, 1], [1, .45], [.5, .45]]],
    [[[.5, 0], [0, .38], [.12, 1], [.88, 1], [1, .38], [.5, 0]]],
    [[[0, 1], [0, 0], [.9, 0], [1, .3], [.85, .55], [0, .55]]],
    [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]]
  ];
}
function pa_arrow(p, dir, w){
  const nx = -dir[1], ny = dir[0], b = [p[0] - dir[0]*w*.2, p[1] - dir[1]*w*.2];
  return [[b[0] + nx*w*1.05, b[1] + ny*w*1.05], [p[0] + dir[0]*w*1.6, p[1] + dir[1]*w*1.6], [b[0] - nx*w*1.05, b[1] - ny*w*1.05]];
}
function pa_gPiece(r, H, sch, k){
  const W = H*lerp(.19, .24, r()), O = Math.max(3*k, H*.065), F = Math.max(2.5*k, H*.05), D = H*lerp(.1, .17, r());
  const ea = (r() < .7 ? .75 : 2.35) + (r() - .5)*.5, ex = Math.cos(ea), ey = Math.sin(ea);
  const G = pa_glyphs(), nL = 4 + Math.floor(r()*3), strokes = [], polys = [];
  let x = 0;
  for (let li = 0; li < nL; li++){
    const gl = G[Math.floor(r()*G.length)], gw = H*lerp(.58, .9, r()), gh = H*lerp(.86, 1.16, r()), by = (r() - .5)*H*.3, rot = (r() - .5)*.42;
    const cx = x + gw*.5, cs = Math.cos(rot), sn = Math.sin(rot);
    for (const line of gl){
      const P = line.map(([u, v]) => {
        const px = u*gw + (1 - v)*gh*.3 + (r() - .5)*H*.14 - gw*.5, py = v*gh - gh/2 + by + (r() - .5)*H*.14;
        return [cx + px*cs - py*sn, px*sn + py*cs];
      });
      // bars run on into the next letter now and then, so the letters lock together
      for (const [i0, i1] of [[P.length - 1, P.length - 2], [0, 1]]) if (r() < .45){
        const e = P[i0], q = P[i1], f = lerp(.25, .75, r()); P[i0] = [e[0] + (e[0] - q[0])*f, e[1] + (e[1] - q[1])*f];
      }
      const w = W*lerp(.85, 1.15, r());
      strokes.push({P, w});
      const end = (i0, i1) => { const e = P[i0], q = P[i1], l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1; return [e, [(e[0] - q[0])/l, (e[1] - q[1])/l]]; };
      if (r() < .42){ const [e, dr] = end(P.length - 1, P.length - 2); polys.push(pa_arrow(e, dr, w)); }
      if (r() < .2){ const [e, dr] = end(0, 1); polys.push(pa_arrow(e, dr, w)); }
      if (P.length > 2 && r() < .45){
        // a spike out of a corner
        const i = 1 + Math.floor(r()*(P.length - 2)), v = P[i], a = P[i - 1], b = P[i + 1];
        let ox = (v[0] - a[0])/(Math.hypot(v[0] - a[0], v[1] - a[1]) || 1) + (v[0] - b[0])/(Math.hypot(v[0] - b[0], v[1] - b[1]) || 1);
        let oy = (v[1] - a[1])/(Math.hypot(v[0] - a[0], v[1] - a[1]) || 1) + (v[1] - b[1])/(Math.hypot(v[0] - b[0], v[1] - b[1]) || 1);
        const l = Math.hypot(ox, oy) || 1; ox /= l; oy /= l;
        const L = w*lerp(1.4, 2.4, r());
        polys.push([[v[0] - oy*w*.42, v[1] + ox*w*.42], [v[0] + ox*L, v[1] + oy*L], [v[0] + oy*w*.42, v[1] - ox*w*.42]]);
      }
    }
    if (li < nL - 1 && r() < .4){
      // a bar thrown across into the next letter, locking the two together
      const y0 = (r() - .5)*H*.6 + by, P = [[cx - gw*lerp(.1, .3, r()), y0], [cx + gw*lerp(.7, 1.1, r()), y0 + (r() - .5)*H*.5]];
      strokes.push({P, w: W*lerp(.6, .85, r())}); if (r() < .5) polys.push(pa_arrow(P[1], (() => { const l = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); return [(P[1][0] - P[0][0])/l, (P[1][1] - P[0][1])/l]; })(), W*.8));
    }
    x += gw*lerp(.48, .64, r());
  }
  if (r() < .6){
    // a swoosh under the piece that ends in an arrow
    const P = [], y0 = H*lerp(.45, .65, r()), sag = H*lerp(.15, .45, r()), x0 = -H*.15, x1 = x + H*.35;
    for (let i = 0; i <= 24; i++){ const q = i/24; P.push([lerp(x0, x1, q), y0 + sag*4*q*(1 - q) - q*H*.25]); }
    const w = W*.62; strokes.push({P, w});
    const e = P[24], qq = P[23], l = Math.hypot(e[0] - qq[0], e[1] - qq[1]); polys.push(pa_arrow(e, [(e[0] - qq[0])/l, (e[1] - qq[1])/l], w*1.15));
  }
  const all = [...strokes.flatMap(s => s.P), ...polys.flat()], [bx0, by0, bx1, by1] = pa_bbox(all);
  const M = W*.6 + O + F + D + H*.35 + 8*k, cv = pa_canvas(bx1 - bx0 + 2*M, by1 - by0 + 2*M), q = cv.getContext('2d');
  const sx = M - bx0, sy = M - by0;
  const shapeAll = (ctx, extra, dx, dy) => {
    ctx.save(); ctx.translate(sx + dx, sy + dy); ctx.lineJoin = 'miter'; ctx.miterLimit = 3; ctx.lineCap = 'square';
    for (const s of strokes){ ctx.lineWidth = s.w + extra; pa_path(ctx, s.P); ctx.stroke(); }
    for (const p of polys){ pa_path(ctx, p, true); ctx.fill(); if (extra > 0){ ctx.lineWidth = extra; ctx.stroke(); } }
    ctx.restore();
  };
  const step = Math.max(1.2*k, D/28);
  // mist of the outline color around the piece
  q.save(); q.filter = `blur(${Math.round(H*.05)}px)`; q.globalAlpha = .14; q.fillStyle = q.strokeStyle = sch.l;
  shapeAll(q, 2*O + 2*F + H*.16, ex*D*.5, ey*D*.5); q.restore();
  // outer line around the whole block, then the block's outline and body, then the face's outline
  q.fillStyle = q.strokeStyle = sch.ff; for (let s = 0; s <= D; s += step) shapeAll(q, 2*O + 2*F, ex*s, ey*s);
  q.fillStyle = q.strokeStyle = sch.l; for (let s = 0; s <= D; s += step) shapeAll(q, 2*O, ex*s, ey*s);
  for (let s = D; s > 0; s -= step){ q.fillStyle = q.strokeStyle = mix(sch.x, '#000000', .38*s/D); shapeAll(q, 0, ex*s, ey*s); }
  q.fillStyle = q.strokeStyle = sch.l; shapeAll(q, 2*O, 0, 0);
  // the face: a sprayed gradient, sprayed grain where the colors meet, a fill effect, highlights
  const fc = pa_canvas(cv.width, cv.height), f = fc.getContext('2d');
  f.fillStyle = f.strokeStyle = '#fff'; shapeAll(f, 0, 0, 0);
  f.globalCompositeOperation = 'source-in';
  const ga = r()*.6 - .3 + Math.PI/2, gl = Math.max(cv.width, cv.height)*.32, gcx = cv.width/2, gcy = cv.height/2;
  const gr = f.createLinearGradient(gcx - Math.cos(ga)*gl, gcy - Math.sin(ga)*gl, gcx + Math.cos(ga)*gl, gcy + Math.sin(ga)*gl);
  const st = [[0, sch.f[0]], [.3, sch.f[0]], [.52, sch.f[1]], [.72, sch.f[2]], [1, sch.f[2]]];
  st.forEach(([o, c2]) => gr.addColorStop(o, c2)); f.fillStyle = gr; f.fillRect(0, 0, cv.width, cv.height);
  f.globalCompositeOperation = 'source-atop';
  for (let i = 0, ng = Math.round(cv.width*cv.height/420); i < ng; i++){
    const px = r()*cv.width, py = r()*cv.height, pr = (px - gcx)*Math.cos(ga) + (py - gcy)*Math.sin(ga), u = pa_clamp(pr/(2*gl) + .5 + (r() - .5)*.3, 0, 1);
    f.fillStyle = u < .41 ? sch.f[0] : u < .62 ? sch.f[1] : sch.f[2]; f.beginPath(); f.arc(px, py, (.6 + r()*1.3)*k, 0, Math.PI*2); f.fill();
  }
  const fx = Math.floor(r()*3);
  if (fx === 0){
    // bubbles
    for (let i = 0; i < 30; i++){ const br = H*lerp(.025, .09, r()); f.fillStyle = 'rgba(255,255,255,.55)'; f.beginPath(); f.arc(r()*cv.width, r()*cv.height, br, 0, Math.PI*2); f.fill(); f.lineWidth = Math.max(1, br*.18); f.strokeStyle = 'rgba(0,0,0,.25)'; f.stroke(); }
  } else if (fx === 1){
    // cuts: bands of a lighter color crossing the letters
    f.fillStyle = rgba(tint(sch.f[1], .55), .7);
    for (let i = 0; i < 5; i++){ const y = r()*cv.height, hh = H*lerp(.03, .08, r()); f.save(); f.translate(0, y); f.rotate(-.35 + (r() - .5)*.2); f.fillRect(-cv.width, 0, cv.width*3, hh); f.restore(); }
  } else {
    // a darker fade sprayed along the bottom of the letters
    f.fillStyle = rgba(mix(sch.f[2], '#000000', .35), .5); f.filter = `blur(${Math.round(H*.04)}px)`;
    for (let i = 0; i < 12; i++){ f.beginPath(); f.ellipse(r()*cv.width, cv.height*lerp(.55, .8, r()), H*lerp(.2, .5, r()), H*.12, 0, 0, Math.PI*2); f.fill(); }
    f.filter = 'none';
  }
  // highlights: short white bars along the upper edge of each bar
  f.strokeStyle = 'rgba(255,255,255,.92)'; f.lineCap = 'round';
  for (const s of strokes) for (let i = 1; i < s.P.length; i++){
    if (r() < .35) continue;
    const a = s.P[i - 1], b = s.P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0])/l, dy = (b[1] - a[1])/l;
    let nx = -dy, ny = dx; if (ny > 0 || (ny === 0 && nx > 0)){ nx = -nx; ny = -ny; }
    const o = s.w*.26, t0 = lerp(.08, .3, r()), t1 = t0 + lerp(.15, .4, r());
    f.lineWidth = s.w*.09;
    f.beginPath(); f.moveTo(sx + a[0] + dx*l*t0 + nx*o, sy + a[1] + dy*l*t0 + ny*o); f.lineTo(sx + a[0] + dx*l*t1 + nx*o, sy + a[1] + dy*l*t1 + ny*o); f.stroke();
    if (r() < .5){ f.fillStyle = '#fff'; f.beginPath(); f.arc(sx + a[0] + dx*l*(t1 + .07) + nx*o, sy + a[1] + dy*l*(t1 + .07) + ny*o, s.w*.05, 0, Math.PI*2); f.fill(); }
  }
  q.drawImage(fc, 0, 0);
  // drips run from the bottom of the letters, in the face's own color
  // (the face color at a point, from the gradient alone)
  const faceAt = (px, py) => {
    const u = pa_clamp(((px - gcx)*Math.cos(ga) + (py - gcy)*Math.sin(ga))/(2*gl) + .5, 0, 1);
    for (let i = 1; i < st.length; i++) if (u <= st[i][0]){ const a = st[i - 1], b = st[i]; return mix(a[1], b[1], (u - a[0])/Math.max(1e-6, b[0] - a[0])); }
    return st[st.length - 1][1];
  };
  q.lineCap = 'round';
  for (const s of strokes){
    const low = s.P.reduce((b, p) => p[1] > b[1] ? p : b, s.P[0]);
    if (r() < .45) continue;
    const n = 1 + Math.floor(r()*3);
    for (let i = 0; i < n; i++){
      const px = sx + low[0] + (r() - .5)*s.w*1.2, py = sy + low[1] + s.w*.2;
      const col = faceAt(px, py), L = H*lerp(.08, .5, Math.pow(r(), 1.5)), w = s.w*lerp(.06, .13, r());
      q.strokeStyle = q.fillStyle = col; q.lineWidth = w;
      q.beginPath(); q.moveTo(px, py - s.w*.3); q.quadraticCurveTo(px + (r() - .5)*w*2, py + L*.5, px + (r() - .5)*w, py + L); q.stroke();
      q.beginPath(); q.ellipse(px, py + L, w*.8, w*1.05, 0, 0, Math.PI*2); q.fill();
    }
  }
  // sparkles and overspray
  for (let i = 0, n = 1 + Math.floor(r()*3); i < n; i++){
    const s = strokes[Math.floor(r()*strokes.length)], p = s.P[Math.floor(r()*s.P.length)], R = H*lerp(.09, .16, r()), cx0 = sx + p[0], cy0 = sy + p[1] - s.w*.4;
    q.beginPath(); for (let j = 0; j < 8; j++){ const an = j*Math.PI/4, rr = j % 2 ? R*.18 : R; j ? q.lineTo(cx0 + Math.cos(an)*rr, cy0 + Math.sin(an)*rr) : q.moveTo(cx0 + rr, cy0); } q.closePath();
    q.fillStyle = '#ffffff'; q.lineWidth = Math.max(1.5*k, R*.08); q.strokeStyle = sch.l; q.stroke(); q.fill();
  }
  for (let i = 0; i < 420; i++){
    const s = strokes[Math.floor(r()*strokes.length)], j = Math.floor(r()*(s.P.length - 1)), a = s.P[j], b = s.P[j + 1], u = r();
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1])/l, ny = (b[0] - a[0])/l, side = r() < .5 ? -1 : 1;
    const dd = (s.w/2 + O + F + Math.pow(r(), 2)*H*.22)*side;
    q.fillStyle = rgba(r() < .6 ? sch.l : sch.f[Math.floor(r()*3)], .25 + .45*r());
    q.beginPath(); q.arc(sx + lerp(a[0], b[0], u) + nx*dd, sy + lerp(a[1], b[1], u) + ny*dd, (.5 + 1.3*r())*k, 0, Math.PI*2); q.fill();
  }
  return {cv, ax: sx + x/2, ay: sy};
}
PAT_NEW.grafiti = {
  size: 2048, own: true, medium: 'aerosol', escala: [30, 100, 60], densidad: 70, grosor: 50, angulo: true,
  draw(c, h, S, t){
    const d = t.densidad/100, g = t.grosor/100, k = S/2048;
    const SCH = [
      {f:['#ffe14a', '#ff9a1f', '#ff2e63'], x:'#5a1a7a', l:'#16101e', ff:'#f8f4ea'},
      {f:['#36f1d0', '#2b8cff', '#8a3cff'], x:'#16205c', l:'#0e0b16', ff:'#ffe14a'},
      {f:['#ff5fc8', '#ff2e63', '#ffcf3a'], x:'#2a0f3f', l:'#140d1a', ff:'#9dfcff'},
      {f:['#b6ff4a', '#20d6a0', '#1a74ff'], x:'#0d3b3a', l:'#0c1014', ff:'#ffffff'},
      {f:['#ff7a1a', '#ffd23f', '#fff2a8'], x:'#7a1d12', l:'#1a0e0a', ff:'#5be0ff'},
      {f:['#c86bff', '#ff5fc8', '#ffb23f'], x:'#2b1458', l:'#120c1c', ff:'#c9ff4a'},
      {f:['#ffffff', '#bfe9ff', '#4fb8ff'], x:'#1c2f6e', l:'#0a0d18', ff:'#ff3b6b'}
    ];
    // background: sprayed clouds, only on the denser settings, so the pieces sit on one continuous wall
    const CL = ['#2b1458', '#ff2e63', '#1a74ff', '#20d6a0', '#ffcf3a', '#8a3cff', '#151018', '#ff7a1a'], nCloud = Math.round(pa_clamp((d - .2)/.8, 0, 1)*12);
    for (let i = 0; i < nCloud; i++){
      const r = pa_rng(5003 + 977*i), x = r()*S, y = r()*S, R = S*lerp(.1, .2, r()), col = CL[Math.floor(r()*CL.length)];
      const P = pa_irregular(r, 11, R, R*lerp(.6, 1, r()), .25).map(([u, v]) => [x + u, y + v]);
      for (const [ox, oy] of pa_offs(S, x - R*1.4, y - R*1.4, x + R*1.4, y + R*1.4)){
        c.save(); c.translate(ox, oy); c.filter = `blur(${Math.round(R*.05)}px)`; c.fillStyle = rgba(col, .96); pa_blob(c, P); c.fill(); c.restore();
      }
      c.fillStyle = col;
      for (let j = 0; j < 500; j++){
        const an = r()*Math.PI*2, rr = R*(.8 + .55*Math.pow(r(), .7)), px = x + Math.cos(an)*rr, py = y + Math.sin(an)*rr*.85, pr = (.5 + 1.4*r())*k;
        for (const [ox, oy] of pa_offs(S, px - 3, py - 3, px + 3, py + 3)){ c.globalAlpha = .3 + .5*r(); c.beginPath(); c.arc(px + ox, py + oy, pr, 0, Math.PI*2); c.fill(); }
      }
      c.globalAlpha = 1;
    }
    // pieces at low-discrepancy positions, so any number of them spreads over the tile
    const H = lerp(.095, .18, g)*S, n = Math.round(lerp(3, 15, d)*Math.min(1.25, Math.pow(.1375*S/H, 1.5)));
    for (let i = 0; i < n; i++){
      const r = pa_rng(3301 + 7919*i), sch = SCH[Math.floor(r()*SCH.length)], P = pa_gPiece(r, H, sch, k);
      const x = ((.31 + i*.7548776662) % 1)*S, y = ((.17 + i*.5698402910) % 1)*S, rot = (r() - .5)*.32, R = Math.hypot(P.cv.width, P.cv.height)/2 + 4;
      for (const [ox, oy] of pa_offs(S, x - R, y - R, x + R, y + R)){
        c.save(); c.translate(x + ox, y + oy); c.rotate(rot); c.drawImage(P.cv, -P.cv.width/2, -P.cv.height/2); c.restore();
      }
    }
    // height: spray paint is a thin film, a little thicker where coats pile up (outlines, block)
    const tmp = pa_canvas(S, S), tc = tmp.getContext('2d');
    tc.drawImage(c.canvas, 0, 0); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = pa_gray(34); tc.fillRect(0, 0, S, S);
    h.drawImage(tmp, 0, 0);
  }
};

/* ---------- 03 Sticker bomb — Collage de stickers ----------
   Die-cut stickers of every size and kind, slapped on one over another: badges, labels, original little
   characters, bolts, bursts, scopes, barcodes, records, masking tape notes, words. Some are torn (the white
   backing shows along a ragged edge), some have a corner or an edge lifting off, curled up and casting a shadow. */
function pa_sticker(r, s, k, pal){
  const W = '#fbfaf5', bw = Math.max(3*k, s*.075), m = Math.ceil(2*(s*1.45 + bw + 10*k)), K = pa_canvas(m, m), x = K.getContext('2d');
  const pick = a => a[Math.floor(r()*a.length)], A = pick(pal), B = pick(pal.filter(c2 => c2 !== A)), C = pick(pal.filter(c2 => c2 !== A && c2 !== B));
  const inkOn = c2 => lum(c2) > .55 ? '#151515' : '#ffffff', kinds = 16, kind = Math.floor(r()*kinds);
  const FB = n => `700 ${Math.round(n)}px "Archivo", "Helvetica Neue", Arial, sans-serif`, FI = n => `600 ${Math.round(n)}px "Inter Tight", "Inter", Arial, sans-serif`;
  const FM = n => `${Math.round(n)}px "Permanent Marker", "Marker Felt", cursive`, FC = n => `700 ${Math.round(n)}px "Courier New", Courier, monospace`;
  const rot = (r() - .5)*(kind === 9 ? 1.6 : 1.1);
  x.translate(m/2, m/2); x.rotate(rot); x.lineJoin = 'round'; x.lineCap = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const border = path => { path(); x.fillStyle = W; x.strokeStyle = W; x.lineWidth = 2*bw; x.stroke(); x.fill(); };
  const rrect = (w, h2, rr) => { x.beginPath(); x.moveTo(-w/2 + rr, -h2/2); x.arcTo(w/2, -h2/2, w/2, h2/2, rr); x.arcTo(w/2, h2/2, -w/2, h2/2, rr); x.arcTo(-w/2, h2/2, -w/2, -h2/2, rr); x.arcTo(-w/2, -h2/2, w/2, -h2/2, rr); x.closePath(); };
  const circle = R => { x.beginPath(); x.arc(0, 0, R, 0, Math.PI*2); };
  const wave = (w, h2, type, lw, col) => {
    x.beginPath();
    for (let i = 0; i <= 80; i++){
      const u = i/80, ph = (u*2.5) % 1, v = type === 0 ? Math.sin(u*2.5*Math.PI*2) : type === 1 ? 1 - 2*ph : type === 2 ? (ph < .5 ? 1 : -1) : 1 - 4*Math.abs(ph - .5);
      const px = -w/2 + u*w, py = -v*h2/2; i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.lineWidth = lw; x.strokeStyle = col; x.lineJoin = 'miter'; x.stroke(); x.lineJoin = 'round';
  };
  const eyes = (ex, ey, er, look) => {
    for (const sx of [-1, 1]){ x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex*sx, ey, er, er*1.15, 0, 0, Math.PI*2); x.fill(); x.lineWidth = er*.22; x.strokeStyle = '#151515'; x.stroke();
      x.fillStyle = '#151515'; x.beginPath(); x.arc(ex*sx + look*er*.35, ey + er*.15, er*.48, 0, Math.PI*2); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(ex*sx + look*er*.35 - er*.15, ey - er*.05, er*.15, 0, Math.PI*2); x.fill(); }
  };
  const arcText = (txt, R, size, col, font) => {
    x.font = font(size); x.fillStyle = col; const n = txt.length, step = Math.PI*2/n;
    for (let i = 0; i < n; i++){ x.save(); x.rotate(i*step); x.translate(0, -R); x.fillText(txt[i], 0, 0); x.restore(); }
  };
  if (kind === 0){
    // round badge: lettering around the rim, an icon in the middle
    border(() => circle(s)); circle(s); x.fillStyle = A; x.fill(); circle(s*.68); x.fillStyle = B; x.fill();
    arcText(pick(['ANALOG SOUND • ANALOG SOUND • ', 'KEEP IT ANALOG • KEEP IT ANALOG • ', 'VOLTAGE CONTROLLED • VOLTAGE CONTROLLED • ', 'PATCH CABLE CLUB • EST. 1970 • ', 'SUBTRACTIVE • SYNTHESIS • ']), s*.84, s*.17, inkOn(A), FB);
    const ic = Math.floor(r()*3);
    if (ic === 0) wave(s*1.05, s*.5, Math.floor(r()*4), s*.09, inkOn(B));
    else if (ic === 1){ x.fillStyle = inkOn(B); x.font = FB(s*.5); x.fillText(pick(['1970', 'VCO', 'LFO', '440']), 0, s*.03); }
    else { x.fillStyle = C; x.beginPath(); [[.05, -.55], [-.3, .08], [-.02, .08], [-.12, .55], [.3, -.12], [.02, -.12]].forEach(([u, v], i) => i ? x.lineTo(u*s, v*s) : x.moveTo(u*s, v*s)); x.closePath(); x.fill(); x.lineWidth = s*.05; x.strokeStyle = '#151515'; x.stroke(); }
  } else if (kind === 1){
    // module label: a colored header band and a big name
    const w = s*2.1, h2 = s*lerp(.95, 1.25, r());
    border(() => rrect(w, h2, h2*.16)); rrect(w, h2, h2*.16); x.fillStyle = A; x.fill();
    x.save(); rrect(w, h2, h2*.16); x.clip(); x.fillStyle = B; x.fillRect(-w/2, -h2/2, w, h2*.3); x.restore();
    x.fillStyle = inkOn(B); x.font = FI(h2*.12); x.fillText(pick(['VOLTAGE CONTROLLED OSCILLATOR', 'LOW PASS · 24 dB/OCT', 'CONTOUR GENERATOR', 'MODULATION MIX', 'NOISE · PINK / WHITE', 'LOUDNESS CONTOUR']), 0, -h2*.35, w*.9);
    x.fillStyle = inkOn(A); x.font = FB(h2*.46); x.fillText(pick(['VCO', 'VCF', 'VCA', 'LFO', 'ENV', 'GLIDE', 'OSC 3', 'MIX', 'NOISE', 'A-440']), 0, h2*.14, w*.86);
  } else if (kind === 2){
    // an original little monster: a lumpy body, big eyes, a toothy grin
    const P = pa_irregular(r, 9, s*.95, s*.85, .14);
    border(() => pa_blob(x, P)); pa_blob(x, P); x.fillStyle = A; x.fill(); x.lineWidth = s*.06; x.strokeStyle = '#151515'; x.stroke();
    eyes(s*.3, -s*.18, s*.22, (r() - .5)*2);
    x.beginPath(); x.moveTo(-s*.38, s*.22); x.quadraticCurveTo(0, s*.62, s*.38, s*.22); x.closePath(); x.fillStyle = '#151515'; x.fill();
    x.fillStyle = '#fff'; for (const tx of [-.18, .12]){ x.beginPath(); x.moveTo((tx - .07)*s, s*.24); x.lineTo((tx + .07)*s, s*.24); x.lineTo(tx*s, s*.36); x.closePath(); x.fill(); }
    x.fillStyle = rgba('#ff6b9a', .7); for (const sx2 of [-1, 1]){ x.beginPath(); x.ellipse(sx2*s*.55, s*.12, s*.1, s*.06, 0, 0, Math.PI*2); x.fill(); }
  } else if (kind === 3){
    // lightning bolt
    const P = [[.18, -1], [-.5, .12], [-.04, .12], [-.22, 1], [.52, -.2], [.06, -.2], [.32, -1]].map(([u, v]) => [u*s, v*s]);
    border(() => pa_path(x, P, true)); pa_path(x, P, true); x.fillStyle = pick(['#ffd23f', '#ff7a1a', '#7dff8a', '#ff5fd2']); x.fill(); x.lineWidth = s*.07; x.strokeStyle = '#151515'; x.lineJoin = 'miter'; x.stroke(); x.lineJoin = 'round';
  } else if (kind === 4){
    // burst with a shout in it
    const n = 12 + Math.floor(r()*8), P = [];
    for (let i = 0; i < 2*n; i++){ const a = i*Math.PI/n, R = (i % 2 ? s*.7 : s)*(1 + (r() - .5)*.12); P.push([Math.cos(a)*R, Math.sin(a)*R]); }
    border(() => pa_path(x, P, true)); pa_path(x, P, true); x.fillStyle = A; x.fill();
    x.font = FB(s*.42); x.lineWidth = s*.1; x.strokeStyle = '#151515'; const txt = pick(['LOUD!', '1970', 'FUZZ', '−12 dB', 'ON!', 'WOW', '440 Hz']);
    x.save(); x.rotate(-.12); x.strokeText(txt, 0, 0, s*1.3); x.fillStyle = B === '#151515' ? '#ffffff' : B; x.fillText(txt, 0, 0, s*1.3); x.restore();
  } else if (kind === 5){
    // an eye with rays
    const ew = s, eh = s*.55, eye = () => { x.beginPath(); x.moveTo(-ew, 0); x.quadraticCurveTo(0, -eh*1.6, ew, 0); x.quadraticCurveTo(0, eh*1.6, -ew, 0); x.closePath(); };
    border(eye); eye(); x.fillStyle = '#fbfbf7'; x.fill();
    x.save(); eye(); x.clip(); x.fillStyle = A; x.beginPath(); x.arc(0, 0, eh*.85, 0, Math.PI*2); x.fill(); x.fillStyle = '#151515'; x.beginPath(); x.arc(0, 0, eh*.38, 0, Math.PI*2); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(-eh*.25, -eh*.25, eh*.13, 0, Math.PI*2); x.fill(); x.restore();
    eye(); x.lineWidth = s*.07; x.strokeStyle = '#151515'; x.stroke();
    x.lineWidth = s*.06; for (let i = 0; i < 7; i++){ const a = Math.PI*(1.15 + i*.7/6); x.beginPath(); x.moveTo(Math.cos(a)*ew*.75, Math.sin(a)*eh*1.25); x.lineTo(Math.cos(a)*ew*.95, Math.sin(a)*eh*1.7); x.stroke(); }
  } else if (kind === 6){
    // a scope: a glowing waveform on a dark screen
    const w = s*2, h2 = s*1.25; border(() => rrect(w, h2, s*.16)); rrect(w, h2, s*.16); x.fillStyle = '#101418'; x.fill();
    x.strokeStyle = 'rgba(120,255,170,.16)'; x.lineWidth = Math.max(1, s*.012);
    for (let i = -4; i <= 4; i++){ x.beginPath(); x.moveTo(i*w/10, -h2*.42); x.lineTo(i*w/10, h2*.42); x.stroke(); }
    for (let i = -2; i <= 2; i++){ x.beginPath(); x.moveTo(-w*.45, i*h2/6); x.lineTo(w*.45, i*h2/6); x.stroke(); }
    const neon = pick(['#7dff8a', '#5be0ff', '#ff5fd2', '#ffd23f']), ty = Math.floor(r()*4);
    x.globalAlpha = .35; wave(w*.82, h2*.55, ty, s*.16, neon); x.globalAlpha = 1; wave(w*.82, h2*.55, ty, s*.05, tint(neon, .5));
    x.fillStyle = neon; x.font = FC(h2*.11); x.textAlign = 'left'; x.fillText(pick(['OSC 1', 'OSC 2', 'OSC 3', 'LFO']), -w*.44, -h2*.38); x.textAlign = 'center';
  } else if (kind === 7){
    // a barcode label
    const w = s*2.1, h2 = s*1.1; border(() => rrect(w, h2, s*.06)); rrect(w, h2, s*.06); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = Math.max(1, s*.015); x.strokeStyle = '#c9c6bd'; x.stroke();
    x.fillStyle = '#151515'; let bx = -w*.42;
    while (bx < w*.42){ const bwid = s*(.015 + .045*Math.floor(r()*3)/2); if (r() > .35) x.fillRect(bx, -h2*.28, bwid, h2*.48); bx += bwid + s*.025; }
    x.font = FC(h2*.11); x.fillText(String(Math.floor(r()*9e11)).padStart(12, '0').replace(/(\d)(?=(\d{4})+$)/g, '$1 '), 0, h2*.33, w*.9);
    x.font = FB(h2*.11); x.fillText(pick(['MODEL 1970 · SER. 04412', 'MONO · 3 OSC · 44 KEYS', 'HANDLE WITH CARE']), 0, -h2*.4, w*.9);
  } else if (kind === 8){
    // a record
    border(() => circle(s)); circle(s); x.fillStyle = '#141414'; x.fill();
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = Math.max(1, s*.01); for (let rr2 = s*.45; rr2 < s*.97; rr2 += s*.035){ x.beginPath(); x.arc(0, 0, rr2, 0, Math.PI*2); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = s*.05; x.beginPath(); x.arc(0, 0, s*.75, -2.4, -1.7); x.stroke(); x.beginPath(); x.arc(0, 0, s*.75, .7, 1.4); x.stroke();
    circle(s*.36); x.fillStyle = A; x.fill(); x.fillStyle = inkOn(A); x.font = FB(s*.11); x.fillText(pick(['SIDE A', 'B-SIDE', '33⅓', 'DEMO']), 0, -s*.15); x.font = FI(s*.08); x.fillText(pick(['LOW END THEORY', 'MOOG TONES', 'NIGHT DRIVE']), 0, s*.15, s*.6);
    circle(s*.05); x.fillStyle = W; x.fill();
  } else if (kind === 9){
    // masking tape with a note in marker: no die-cut border, it is tape
    const w = s*2.5, h2 = s*lerp(.42, .6, r()), P = [];
    for (let i = 0; i <= 10; i++) P.push([-w/2 + (r() - .5)*h2*.12, -h2/2 + i*h2/10]);
    for (let i = 0; i <= 10; i++) P.push([w/2 + (r() - .5)*h2*.12, h2/2 - i*h2/10]);
    pa_path(x, P, true); x.fillStyle = 'rgba(232,217,168,.92)'; x.fill();
    x.fillStyle = '#1b1a18'; x.font = FM(h2*.52); x.fillText(pick(['OSC 2  −7', 'LOW PASS!!', "DON'T TOUCH", 'SET 440', 'GIG SAT 11/30', 'TUNE ME', 'EMPHASIS 7', 'SAW + SQUARE']), 0, h2*.04, w*.86);
  } else if (kind === 10){
    // a die-cut word
    const txt = pick(['NOISE', 'SYNTH', 'WAVES', 'LO-FI', 'DIY', 'FUZZ', 'ANALOG', 'DRONE', 'BASS', 'SQUELCH']);
    x.font = FB(s*.72); const tw = x.measureText(txt).width, sc = Math.min(1, s*2.1/tw); x.scale(sc, sc);
    x.lineWidth = 2*bw/sc + s*.12; x.strokeStyle = W; x.strokeText(txt, 0, 0);
    x.lineWidth = s*.12; x.strokeStyle = '#151515'; x.strokeText(txt, 0, 0);
    const gr = x.createLinearGradient(0, -s*.35, 0, s*.35); gr.addColorStop(0, A); gr.addColorStop(1, B); x.fillStyle = gr; x.fillText(txt, 0, 0);
  } else if (kind === 11){
    // a little ghost
    const gh = () => { x.beginPath(); x.moveTo(-s*.75, s*.85); x.lineTo(-s*.75, -s*.1); x.arc(0, -s*.1, s*.75, Math.PI, 0); x.lineTo(s*.75, s*.85);
      for (let i = 0; i < 4; i++){ const x0 = s*.75 - (i + 1)*s*.375; x.quadraticCurveTo(x0 + s*.19, s*(i % 2 ? .62 : 1.05), x0, s*.85); } x.closePath(); };
    border(gh); gh(); x.fillStyle = tint(A, .45); x.fill(); x.lineWidth = s*.06; x.strokeStyle = '#151515'; x.stroke();
    x.fillStyle = '#151515'; for (const sx2 of [-1, 1]){ x.beginPath(); x.ellipse(sx2*s*.25, -s*.15, s*.09, s*.15, 0, 0, Math.PI*2); x.fill(); }
    x.beginPath(); x.ellipse(0, s*.18, s*.12, s*.08, 0, 0, Math.PI*2); x.fill();
  } else if (kind === 12){
    // a knob, turned all the way up
    border(() => circle(s)); circle(s); x.fillStyle = A; x.fill();
    arcText(pick(['TURN IT UP • TURN IT UP • ', 'MORE RESONANCE • MORE • ', 'ALL THE WAY TO 10 • ']), s*.83, s*.15, inkOn(A), FB);
    x.strokeStyle = inkOn(A); x.lineWidth = s*.03; for (let i = 0; i <= 10; i++){ const a = -Math.PI*1.25 + i*Math.PI*1.5/10; x.beginPath(); x.moveTo(Math.cos(a)*s*.56, Math.sin(a)*s*.56); x.lineTo(Math.cos(a)*s*.66, Math.sin(a)*s*.66); x.stroke(); }
    circle(s*.46); x.fillStyle = '#151515'; x.fill(); circle(s*.3); x.fillStyle = '#d8d8d4'; x.fill();
    const a = Math.PI*.25; x.lineWidth = s*.06; x.strokeStyle = '#ffffff'; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - Math.PI/2)*s*.42, Math.sin(a - Math.PI/2)*s*.42); x.stroke();
  } else if (kind === 13){
    // a melting face
    const mf = () => { x.beginPath(); x.arc(0, -s*.05, s*.8, Math.PI*.95, Math.PI*.05);
      const dr = [[.62, .3], [.38, .85], [.12, .45], [-.15, 1], [-.42, .55], [-.66, .25]];
      for (const [u, v] of dr){ x.lineTo(u*s + s*.08, s*.3); x.quadraticCurveTo(u*s + s*.08, s*(.3 + v*.6), u*s, s*(.3 + v*.6)); x.quadraticCurveTo(u*s - s*.08, s*(.3 + v*.6), u*s - s*.08, s*.3); }
      x.closePath(); };
    border(mf); mf(); x.fillStyle = pick(['#ffd23f', '#ff5fd2', '#7dff8a', '#5be0ff']); x.fill(); x.lineWidth = s*.06; x.strokeStyle = '#151515'; x.stroke();
    x.lineWidth = s*.08; for (const sx2 of [-1, 1]){ x.beginPath(); x.moveTo(sx2*s*.3 - s*.1, -s*.35); x.lineTo(sx2*s*.3 + s*.1, -s*.15); x.moveTo(sx2*s*.3 + s*.1, -s*.35); x.lineTo(sx2*s*.3 - s*.1, -s*.15); x.stroke(); }
    x.beginPath(); x.moveTo(-s*.35, s*.12); for (let i = 1; i <= 6; i++) x.lineTo(-s*.35 + i*s*.7/6, s*(.12 + (i % 2 ? .07 : -.03))); x.stroke();
  } else if (kind === 14){
    // checkerboard square with a seal in the middle
    const w = s*1.7; border(() => rrect(w, w, s*.08)); x.save(); rrect(w, w, s*.08); x.clip();
    const n = 6, q = w/n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ x.fillStyle = (i + j) % 2 ? '#151515' : A; x.fillRect(-w/2 + i*q, -w/2 + j*q, q, q); } x.restore();
    circle(s*.5); x.fillStyle = B; x.fill(); x.lineWidth = s*.05; x.strokeStyle = '#151515'; x.stroke();
    x.fillStyle = inkOn(B); x.font = FB(s*.3); x.fillText(pick(['1970', 'MONO', 'D', 'OSC']), 0, s*.02, s*.85);
  } else {
    // a star
    const P = []; for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, R = i % 2 ? s*.42 : s; P.push([Math.cos(a)*R, Math.sin(a)*R]); }
    border(() => pa_path(x, P, true)); pa_path(x, P, true); x.fillStyle = A; x.fill(); x.lineWidth = s*.06; x.strokeStyle = '#151515'; x.stroke();
    if (r() < .6){ x.fillStyle = inkOn(A); x.font = FB(s*.26); x.fillText(pick(['★', 'NO. 1', 'MOOD', 'D']), 0, s*.08, s*.7); }
  }
  // tears and lifts are worked on the finished sticker (rotated with it), so they work for any shape
  x.setTransform(1, 0, 0, 1, 0, 0);
  const cx = m/2, cy = m/2, half = (dir, f, g2) => {
    // the half-plane beyond a line at distance f from the centre, facing dir
    const nx = Math.cos(dir), ny = Math.sin(dir), px = -ny, py = nx, L = m*2;
    g2.beginPath(); g2.moveTo(cx + nx*f + px*L, cy + ny*f + py*L); g2.lineTo(cx + nx*(f + L) + px*L, cy + ny*(f + L) + py*L);
    g2.lineTo(cx + nx*(f + L) - px*L, cy + ny*(f + L) - py*L); g2.lineTo(cx + nx*f - px*L, cy + ny*f - py*L); g2.closePath();
  };
  const jagged = (g2, dir, f, amp) => {
    // the half-plane beyond a ragged tear line
    const nx = Math.cos(dir), ny = Math.sin(dir), px = -ny, py = nx, n = Math.ceil(m/(5*k)); let off = 0;
    g2.beginPath();
    for (let i = 0; i <= n; i++){ const u = (i/n - .5)*m*1.5; off = off*.7 + (r() - .5)*amp; g2.lineTo(cx + nx*(f + off) + px*u, cy + ny*(f + off) + py*u); }
    g2.lineTo(cx + nx*(f + m) + px*m*.75, cy + ny*(f + m) + py*m*.75); g2.lineTo(cx + nx*(f + m) - px*m*.75, cy + ny*(f + m) - py*m*.75); g2.closePath();
  };
  const fx = r(), dir = r()*Math.PI*2, R0 = s*.95;
  if (kind !== 9 && fx < .2){
    // torn: the printed layer is gone past a ragged line, leaving a band of white backing, then nothing
    const f = R0*lerp(.1, .55, r());
    x.save(); x.globalCompositeOperation = 'source-atop'; jagged(x, dir, f, 6*k); x.fillStyle = '#ebe7dd'; x.fill(); x.restore();
    x.save(); x.globalCompositeOperation = 'destination-out'; jagged(x, dir, f + s*lerp(.04, .14, r()), 9*k); x.fill(); x.restore();
  }
  let flap = null;
  if (kind !== 9 && fx > .74){
    // a corner (or edge) lifting: what is past the fold line flips over, showing its pale back, curled and shaded
    const f = R0*lerp(.5, .78, r()), nx = Math.cos(dir), ny = Math.sin(dir);
    const kb = pa_canvas(m, m), b = kb.getContext('2d'); b.save(); half(dir, f, b); b.clip(); b.drawImage(K, 0, 0); b.restore();
    x.save(); x.globalCompositeOperation = 'destination-out'; half(dir, f, x); x.fill(); x.restore();
    const fl = pa_canvas(m, m), q = fl.getContext('2d'), qx = cx + nx*f, qy = cy + ny*f;
    // reflection across the fold line
    q.setTransform(1 - 2*nx*nx, -2*nx*ny, -2*nx*ny, 1 - 2*ny*ny, 2*(qx*nx + qy*ny)*nx, 2*(qx*nx + qy*ny)*ny);
    q.drawImage(kb, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = 'source-in';
    const gr = q.createLinearGradient(qx, qy, qx - nx*s*.6, qy - ny*s*.6); gr.addColorStop(0, '#bdb8ad'); gr.addColorStop(.35, '#e3dfd6'); gr.addColorStop(1, '#f7f5ef');
    q.fillStyle = gr; q.fillRect(0, 0, m, m);
    x.save(); x.filter = `blur(${Math.max(2, 4*k)}px) brightness(0)`; x.globalAlpha = .4; x.drawImage(fl, -nx*3*k, -ny*3*k); x.restore();
    x.drawImage(fl, 0, 0);
    flap = {fl, nx, ny, qx, qy};
  }
  // the height of this sticker: vinyl thickness, the backing a bit lower, the lifted flap rising toward its tip
  const HK = pa_canvas(m, m), hk = HK.getContext('2d');
  hk.drawImage(K, 0, 0); hk.globalCompositeOperation = 'source-in'; hk.fillStyle = pa_gray(kind === 9 ? 38 : 62); hk.fillRect(0, 0, m, m);
  if (flap){
    const fh = pa_canvas(m, m), q = fh.getContext('2d'); q.drawImage(flap.fl, 0, 0); q.globalCompositeOperation = 'source-in';
    const gr = q.createLinearGradient(flap.qx, flap.qy, flap.qx - flap.nx*s*.7, flap.qy - flap.ny*s*.7); gr.addColorStop(0, pa_gray(90)); gr.addColorStop(1, pa_gray(255));
    q.fillStyle = gr; q.fillRect(0, 0, m, m); hk.globalCompositeOperation = 'source-over'; hk.drawImage(fh, 0, 0);
  }
  // a soft contact shadow, baked here so every sticker casts it the same way
  const out = pa_canvas(m, m), o = out.getContext('2d');
  o.filter = `blur(${Math.max(1.5, 2.5*k)}px) brightness(0)`; o.globalAlpha = kind === 9 ? .18 : .3; o.drawImage(K, 1.5*k, 2.5*k);
  o.filter = 'none'; o.globalAlpha = 1; o.drawImage(K, 0, 0);
  return {cv: out, hv: HK, m};
}
PAT_NEW.stickers = {
  size: 2048, own: true, medium: 'vinilo', escala: [20, 70, 40], densidad: 74, grosor: 50, angulo: true,
  draw(c, h, S, t){
    const d = t.densidad/100, g = t.grosor/100, k = S/2048;
    const pal = ['#ff3b6b', '#ffd23f', '#3bceac', '#2f7fd8', '#8b5cf6', '#ff7a1a', '#151515', '#f4f4f5', '#7dff8a', '#ff5fd2', '#1d2b53', '#c2221f', '#f1e6c8'];
    // grosor makes them bigger, and fewer, so the share of surface they cover stays with densidad
    const base = S*lerp(.033, .08, g), n = Math.round(lerp(16, 220, d)*Math.min(1.2, Math.pow(S*.056/base, 2)));
    h.save(); h.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++){
      const r = pa_rng(60013 + 7717*i), x = r()*S, y = r()*S, s = base*(.45 + 1.9*Math.pow(r(), 2.6));
      const st = pa_sticker(r, s, k, pal), half = st.m/2;
      for (const [ox, oy] of pa_offs(S, x - half, y - half, x + half, y + half)){
        c.drawImage(st.cv, x - half + ox, y - half + oy);
        h.drawImage(st.hv, x - half + ox, y - half + oy);
      }
    }
    h.restore();
  }
};

/* ---------- 04 Décollage — Afiches arrancados ----------
   Four generations of posters pasted on the same wall, then torn: each layer survives in organic, ragged
   patches, the torn edges show the white core of the paper with its fibres, and where a poster was ripped off it
   leaves pale paper residue and glue stains over the one below. Fragments of giant letters, halftone photos,
   color fields; aged print colors. At low densidad even the oldest layer is torn through to the instrument. */
function pa_dcSheet(x, w, h2, r, fam){
  const pick = a => a[Math.floor(r()*a.length)];
  const WORDS = ['CINEMA', 'GRAN', 'SERA', 'BALLO', 'OPERA', 'TEATRO', 'ROMA', 'FESTA', 'CONCERTO', 'NOTTE', 'LUCE', 'VOCE', 'RADIO', 'SUPER', 'ARTE', 'MUSICA', 'SALA', 'PRIMA', 'MODA', 'GIRO'];
  const NUMS = ['1958', '1962', '1961', 'ORE 21', 'N. 7', '1960', '24'];
  const halftone = (col, cell, cx2, cy2, dark) => {
    // an enlarged photo fragment: dot size follows darkness
    x.fillStyle = col;
    for (let yy = cell/2; yy < h2; yy += cell) for (let xx = (Math.floor(yy/cell) % 2)*cell/2; xx < w; xx += cell){
      const v = dark(xx/w, yy/h2); if (v < .06) continue;
      x.beginPath(); x.arc(xx + cx2, yy + cy2, cell*.56*Math.sqrt(v), 0, Math.PI*2); x.fill();
    }
  };
  const nz = pa_fbm(3, 3, 3, Math.floor(r()*1e6));
  if (fam === 'news'){
    x.fillStyle = '#e8dcc2'; x.fillRect(0, 0, w, h2);
    x.fillStyle = '#26231f'; x.font = `700 ${Math.round(h2*.1)}px Georgia, "Times New Roman", serif`; x.textAlign = 'left'; x.textBaseline = 'top';
    x.fillText(pick(['IL GIORNO', 'CRONACA', 'ULTIME NOTIZIE', 'LA SERA']), w*.05, h2*.04, w*.9);
    x.fillRect(w*.05, h2*.16, w*.9, h2*.006);
    const cols = 3, cw = w*.9/cols;
    for (let ci = 0; ci < cols; ci++) for (let yy = h2*.2; yy < h2*.95; yy += h2*.022){
      if (r() < .05){ yy += h2*.03; continue; }
      x.fillStyle = 'rgba(38,35,31,.75)'; x.fillRect(w*.05 + ci*cw + cw*.04, yy, cw*.92*(r() < .15 ? lerp(.3, .8, r()) : 1), h2*.009);
    }
    if (r() < .7){ const bx = w*.05 + cw*Math.floor(r()*2), by = h2*lerp(.3, .55, r()); x.fillStyle = '#e8dcc2'; x.fillRect(bx, by, cw*2, h2*.3);
      halftone('#2a2622', w*.012, 0, 0, (u, v) => { const uu = (u*w - bx)/(cw*2), vv = (v*h2 - by)/(h2*.3); return uu < 0 || uu > 1 || vv < 0 || vv > 1 ? 0 : nz(uu*.6, vv*.6)*1.4 - .2; }); }
  } else if (fam === 'type'){
    const bg = pick(['#c8402f', '#e9c13a', '#2c5aa0', '#e5772c', '#1d1b19', '#e16a8f', '#3f8a5a']), fg = pick(['#f1e8d6', '#1d1b19', '#e9c13a', '#c8402f'].filter(c2 => c2 !== bg));
    x.fillStyle = bg; x.fillRect(0, 0, w, h2); x.fillStyle = fg; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const words = [pick(WORDS), r() < .6 ? pick(WORDS) : pick(NUMS)]; let yy = h2*.08;
    for (const wd of words){
      x.font = `700 ${Math.round(h2*.42)}px "Archivo", "Helvetica Neue", Arial, sans-serif`;
      const tw = x.measureText(wd).width, sc = w*1.04/tw; x.save(); x.translate(-w*.02, yy + h2*.36); x.scale(sc, 1); x.fillText(wd, 0, 0); x.restore(); yy += h2*.42;
    }
    x.font = `600 ${Math.round(h2*.035)}px "Inter Tight", Arial, sans-serif`; x.fillText(pick(['DAL 12 AL 20 MARZO · ORE 21', 'INGRESSO LIBERO', 'PRIMA VISIONE', 'SALA GRANDE · POSTI NUMERATI']), w*.05, h2*.95, w*.9);
  } else if (fam === 'half'){
    const bg = pick(['#efe4cc', '#9fd0d6', '#f0c6c9', '#f0d35b']), fg = pick(['#1d2f5e', '#1d1b19', '#a8262a']);
    x.fillStyle = bg; x.fillRect(0, 0, w, h2);
    const hx = lerp(.35, .65, r()), hy = lerp(.3, .45, r()), hr = lerp(.18, .3, r());
    halftone(fg, Math.max(6, w*.016), 0, 0, (u, v) => {
      // a figure: head and shoulders, softly lit, in an enlarged photo
      const dh = Math.hypot((u - hx)/(hr*.8), (v - hy)/hr), sh = (v - hy - hr*1.1)/(hr*.8) - Math.abs(u - hx)/(hr*2.2);
      const fig = Math.max(pa_clamp(1.2 - dh, 0, 1), pa_clamp(sh*1.5, 0, 1));
      return pa_clamp(.15 + .8*fig*(.55 + .7*nz(u*1.5, v*1.5)) - .35*pa_clamp(1 - Math.hypot(u - hx + hr*.3, v - hy + hr*.3)/(hr*.5), 0, 1), 0, 1);
    });
    x.fillStyle = pick(['#c8402f', '#1d1b19', '#e9c13a']); x.fillRect(0, h2*.8, w, h2*.2);
    x.fillStyle = '#f1e8d6'; x.font = `700 ${Math.round(h2*.13)}px "Archivo", Arial, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(pick(WORDS), w*.05, h2*.9, w*.9);
  } else if (fam === 'swiss'){
    const bg = pick(['#efe4cc', '#e9c13a', '#2c5aa0', '#c8402f']); x.fillStyle = bg; x.fillRect(0, 0, w, h2);
    const cs = ['#c8402f', '#2c5aa0', '#e9c13a', '#1d1b19', '#e5772c', '#5fb3c8'].filter(c2 => c2 !== bg);
    x.globalAlpha = .92;
    for (let i = 0; i < 4; i++){ x.fillStyle = pick(cs); x.beginPath(); x.arc(r()*w, r()*h2*.8, Math.min(w, h2)*lerp(.15, .45, r()), 0, Math.PI*2); x.fill(); }
    x.fillStyle = pick(cs); x.fillRect(0, h2*lerp(.55, .7, r()), w, h2*.06); x.globalAlpha = 1;
    x.fillStyle = '#1d1b19'; x.font = `700 ${Math.round(h2*.2)}px "Archivo", Arial, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillText(pick(NUMS), w*.95, h2*.95, w*.9);
  } else {
    // stripes and a numeral
    const a = pick(['#c8402f', '#2c5aa0', '#1d1b19', '#3f8a5a']), b = pick(['#efe4cc', '#e9c13a', '#f0c6c9']);
    x.fillStyle = b; x.fillRect(0, 0, w, h2); x.save(); x.rotate(-.5); x.fillStyle = a;
    const sw = Math.min(w, h2)*.06; for (let i = -40; i < 40; i++) x.fillRect(i*sw*2, -h2*2, sw, h2*4); x.restore();
    x.fillStyle = b; x.fillRect(w*.1, h2*.3, w*.8, h2*.4); x.fillStyle = a; x.font = `700 ${Math.round(h2*.3)}px "Archivo", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(pick(NUMS), w*.5, h2*.5, w*.75);
  }
}
PAT_NEW.decollage = {
  size: 2048, own: true, medium: 'papel', escala: [30, 110, 60], densidad: 75, grosor: 50, angulo: false,
  draw(c, h, S, t){
    const d = t.densidad/100, g = t.grosor/100, k = S/2048;
    // the four generations: sheets per side, poster kinds, how the tears run (lattice of the tear noise)
    const LAY = [
      {grid:[3, 2], fams:['news', 'news', 'half'], tear:[3, 3], cover:lerp(.4, 1, d)},
      {grid:[2, 3], fams:['type', 'swiss', 'half'], tear:[2, 5], cover:lerp(.3, .86, d)},
      {grid:[3, 3], fams:['half', 'stripe', 'type'], tear:[4, 3], cover:lerp(.2, .7, d)},
      {grid:[2, 2], fams:['type', 'swiss', 'type'], tear:[2, 4], cover:lerp(.12, .56, d)}
    ];
    // grosor: bigger posters (fewer sheets per side)
    const sc = lerp(1.4, .7, g);
    const imgs = LAY.map((L, li) => {
      const cv = pa_canvas(S, S), x = cv.getContext('2d', {willReadFrequently: true}), r = pa_rng(9001 + 131*li);
      const nx = Math.max(1, Math.round(L.grid[0]*sc)), ny = Math.max(1, Math.round(L.grid[1]*sc)), w = S/nx, h2 = S/ny, offx = r()*S, offy = r()*S;
      x.fillStyle = '#e8dcc2'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++){
        const fam = L.fams[Math.floor(r()*L.fams.length)], seed = Math.floor(r()*1e9), sx = (offx + i*w) % S, sy = (offy + j*h2) % S, gap = 2 + r()*6*k;
        for (const [ox, oy] of pa_offs(S, sx, sy, sx + w, sy + h2)){
          x.save(); x.translate(sx + ox + gap/2, sy + oy + gap/2); x.beginPath(); x.rect(0, 0, w - gap, h2 - gap); x.clip();
          pa_dcSheet(x, w - gap, h2 - gap, pa_rng(seed), fam); x.restore();
        }
      }
      return x.getImageData(0, 0, S, S).data;
    });
    // tear fields on a 256 grid (smooth, anisotropic), plus fine raggedness at pixel scale
    const N = 256, sh = Math.log2(S/N), G = LAY.map((L, li) => pa_vgrid(N, L.tear[0], L.tear[1], 4, 333 + 71*li));
    const T = G.map((a, li) => { const s = Float32Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor((1 - LAY[li].cover)*s.length))]; });
    const FN = 512, fine = pa_vgrid(FN, 16, 16, 3, 4242), res = pa_vgrid(FN, 24, 24, 3, 777), fade = pa_vgrid(N, 2, 2, 3, 99);
    const out = new ImageData(S, S), o = out.data, hd = new ImageData(S, S), hh = hd.data, nL = LAY.length, cell = 1 << sh, inv = 1/cell;
    const MASK = FN*FN - 1, AF = .036, OFF = LAY.map((L, i) => 97*i*FN + 131*i);
    // cells where a layer is far from its edge everywhere can skip it: it is surely gone there and too far to leave residue
    const SKIP = G.map((a, i) => { const s = new Uint8Array(N*N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const x1 = (x + 1) & (N - 1), y1 = (y + 1) & (N - 1);
      s[y*N + x] = Math.max(a[y*N + x], a[y*N + x1], a[y1*N + x], a[y1*N + x1]) + AF/2 < T[i] - .125 ? 1 : 0; } return s; });
    // how far (in px) a point is from layer i's torn edge, given its field value v there: v over the field's slope
    const pxDist = (i, x, y, fj, v) => {
      const a = G[i], gx = x >> sh, gy = y >> sh, tx = (x & (cell - 1))*inv, ty = (y & (cell - 1))*inv, x1 = (gx + 1) & (N - 1), y1 = (gy + 1) & (N - 1);
      const A = a[gy*N + gx], B = a[gy*N + x1], C = a[y1*N + gx], D = a[y1*N + x1], E = D - C - B + A, fv = fine[fj];
      const sx = (B - A + E*ty)*inv + AF*(fine[(fj - (fj & (FN - 1))) + (((fj & (FN - 1)) + 1) & (FN - 1))] - fv), sy = (C - A + E*tx)*inv + AF*(fine[(fj + FN) & MASK] - fv);
      return v/(Math.sqrt(sx*sx + sy*sy) + 1e-5);
    };
    for (let y = 0; y < S; y++){
      const gy = y >> sh, ty = (y & (cell - 1))*inv, r0 = gy*N, r1 = ((gy + 1) & (N - 1))*N, fr = (y & (FN - 1))*FN;
      for (let x = 0; x < S; x++){
        const gx = x >> sh, tx = (x & (cell - 1))*inv, x1 = (gx + 1) & (N - 1), i00 = r0 + gx, i01 = r0 + x1, i10 = r1 + gx, i11 = r1 + x1;
        const p = y*S + x, fi = fr + (x & (FN - 1)), f0 = fine[fi] - .5;
        let vis = -1, m = 0, mj = 0, prox = -9, pl = -1, pj = 0;
        for (let i = nL - 1; i >= 0; i--){
          if (SKIP[i][i00]) continue;
          const a = G[i], top = a[i00] + (a[i01] - a[i00])*tx, bot = a[i10] + (a[i11] - a[i10])*tx, fj = (fi + OFF[i]) & MASK;
          const v = top + (bot - top)*ty + AF*(fine[fj] - .5) - T[i];
          if (v > 0){ vis = i; m = v; mj = fj; break; }
          if (v > prox){ prox = v; pl = i; pj = fj; }
        }
        const j = 4*p;
        if (vis < 0){ hh[j + 3] = 255; continue; }
        const im = imgs[vis]; let R = im[j], Gc = im[j + 1], B = im[j + 2], ht = 40 + 36*vis;
        // the torn edge of this sheet: a frayed rim of the white paper core, a few px wide
        if (m < .04 && pxDist(vis, x, y, mj, m) < (2 + 7*fine[(fi + 40000) & MASK])*k){
          const q = .86 + .14*((Math.imul(p, 1597334677) >>> 0)/4294967296); R = 243*q + R*(1 - q); Gc = 238*q + Gc*(1 - q); B = 226*q + B*(1 - q); ht += 20;
        } else if (pl > vis){
          // where the poster above was ripped away: its shadow along the edge, pale paper residue, glue stains
          const rr = res[fi], above = imgs[pl];
          if (prox > -.012 && pxDist(pl, x, y, pj, prox) > -3*k){ R *= .8; Gc *= .8; B *= .78; }
          else if (prox > -.045 && rr > .58){ const q = pa_clamp((rr - .58)*40, 0, .92); R = lerp(R, lerp(230, above[j], .14), q); Gc = lerp(Gc, lerp(223, above[j + 1], .14), q); B = lerp(B, lerp(207, above[j + 2], .14), q); ht += 14; }
          else if (prox > -.12 && rr < .36){ const q = pa_clamp((.36 - rr)*3, 0, .35); R = lerp(R, 176, q); Gc = lerp(Gc, 146, q); B = lerp(B, 84, q); }
        }
        // age: a little faded and warmer, unevenly
        const ft = fade[i00] + (fade[i01] - fade[i00])*tx, fb = fade[i10] + (fade[i11] - fade[i10])*tx, fd = ft + (fb - ft)*ty;
        const l = .3*R + .59*Gc + .11*B, ds = .12 + .2*fd, lift = .1*pa_clamp((fd - .45)*3, 0, 1);
        R += (l - R)*ds; Gc += (l - Gc)*ds; B += (l - B)*ds;
        o[j] = R + (246 - R)*lift + 4*f0; o[j + 1] = Gc*.975 + (238 - Gc*.975)*lift + 4*f0; o[j + 2] = B*.9 + (220 - B*.9)*lift + 4*f0; o[j + 3] = 255;
        hh[j] = hh[j + 1] = hh[j + 2] = ht + 10*f0; hh[j + 3] = 255;
      }
    }
    c.putImageData(out, 0, 0); h.putImageData(hd, 0, 0);
  }
};

/* ---------- 05 Radical pointillism — Puntillismo radical ----------
   Thousands of short brush dabs, each its own irregular shape, laid pass over pass on a jittered grid so they never
   line up. Colors drift across the surface in soft regions (turquoise into green, yellow into red, magenta into
   blue) with stray dabs of other colors, so they mix in the eye. Every dab has a little body of paint. */
// brush dabs in unit size (1 long on x, 1 wide on y): a blunt, slightly lopsided body loaded at the start (x < 0),
// the bristles lifting off ragged at the end; plus the streaks the bristles leave inside it
function pa_dabShapes(seed, n){
  const r = pa_rng(seed), out = [];
  for (let i = 0; i < n; i++){
    const e = lerp(2.6, 4.2, r()), N = 16, body = new Path2D(), lop = (r() - .5)*.18;
    for (let q = 0; q < N; q++){
      const a = q/N*Math.PI*2, ca = Math.cos(a), sa = Math.sin(a);
      let x = Math.sign(ca)*Math.pow(Math.abs(ca), 2/e)*.5, y = Math.sign(sa)*Math.pow(Math.abs(sa), 2/e)*.5;
      x *= 1 + (r() - .5)*.12; y *= 1 + (r() - .5)*.14;
      if (x > .3) x -= r()*.1*(1 + 2*Math.abs(y));   // ragged where the bristles lift
      y += lop*x;
      q ? body.lineTo(x, y) : body.moveTo(x, y);
    }
    body.closePath();
    const streaks = new Path2D(), ns = 2 + Math.floor(r()*3);
    for (let s = 0; s < ns; s++){
      const y = lerp(-.32, .32, (s + .5)/ns) + (r() - .5)*.08, w = lerp(.04, .09, r()), x0 = lerp(-.42, -.2, r()), x1 = lerp(.15, .44, r());
      streaks.moveTo(x0, y - w/2); streaks.lineTo(x1, y - w*.2 + lop*x1); streaks.lineTo(x1, y + w*.2 + lop*x1); streaks.lineTo(x0, y + w/2); streaks.closePath();
    }
    out.push({body, streaks});
  }
  return out;
}
PAT_NEW.puntillismo = {
  size: 2048, own: true, medium: 'pintura', escala: [15, 60, 32], densidad: 88, grosor: 45, angulo: true,
  draw(c, h, S, t){
    const d = t.densidad/100, g = t.grosor/100, k = S/2048;
    const P = ['#19b3ad', '#2f9e4f', '#8cc63f', '#f4d22a', '#e8432f', '#e0388f', '#2a5bd0'], np = P.length;
    const shapes = pa_dabShapes(2024, 40);
    const sz = lerp(17, 36, g)*k, m = Math.max(8, Math.round(S/sz)), cell = S/m;
    // color zones: a loose net of points, each with a main and a second color; a dab takes the colors of its nearest
    // point, or near a border those of the next one, and a share of dabs ignores both, so the colors mix in the eye
    const flow = pa_fbm(2, 2, 2, 83), r = pa_rng(1980), zr = pa_rng(61), ZG = 5, Z = [];
    for (let i = 0; i < ZG*ZG; i++) Z.push([((i % ZG) + .15 + .7*zr()) / ZG, (Math.floor(i/ZG) + .15 + .7*zr()) / ZG, Math.floor(zr()*np), Math.floor(zr()*np)]);
    const zone = (u, v) => {
      let a = null, da = 9, b = null, db = 9;
      for (const z of Z){ let dx = Math.abs(u - z[0]), dy = Math.abs(v - z[1]); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const dd = dx*dx + dy*dy;
        if (dd < da){ b = a; db = da; a = z; da = dd; } else if (dd < db){ b = z; db = dd; } }
      return [a, b, Math.sqrt(da)/(Math.sqrt(da) + Math.sqrt(db))];
    };
    const passes = 4, total = m*m*passes, n = Math.round(total*lerp(.04, 1, Math.pow(d, 1.2)));
    // tones of each color, a little lighter or deeper, so the dabs vary
    const tones = P.map(col => [mix(col, '#ffffff', .16), mix(col, '#ffffff', .06), col, mix(col, '#000000', .07), mix(col, '#000000', .15)]);
    const hv = pa_gray(42), hs = pa_gray(22);
    h.save(); h.globalCompositeOperation = 'lighter';
    let drawn = 0;
    for (let p = 0; p < passes && drawn < n; p++){
      const order = new Uint32Array(m*m); for (let i = 0; i < order.length; i++) order[i] = i;
      for (let i = order.length - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)), tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
      for (let q = 0; q < order.length && drawn < n; q++, drawn++){
        const ci = order[q] % m, cj = Math.floor(order[q]/m), x = (ci + r())*cell, y = (cj + r())*cell, u = x/S, v = y/S, pr = r();
        const [za, zb, zt] = zone(u, v), zz = r() < zt*.9 ? zb : za;
        const idx = pr < .52 ? zz[2] : pr < .8 ? zz[3] : Math.floor(r()*np);
        const tn = Math.floor(r()*5), col = tones[idx][tn], st = tones[idx][tn < 2 ? 4 : 0];
        const an = flow(u*1.3, v*1.3)*Math.PI*3 + (r() - .5)*1.3;
        const L = sz*lerp(1, 1.9, r()), W = sz*lerp(.62, 1, r()), sh = shapes[Math.floor(r()*shapes.length)], R = L*.6;
        const cs = Math.cos(an), sn = Math.sin(an);
        for (const [ox, oy] of (x < R || y < R || x > S - R || y > S - R) ? pa_offs(S, x - R, y - R, x + R, y + R) : [[0, 0]]){
          c.setTransform(cs*L, sn*L, -sn*W, cs*W, x + ox, y + oy); c.fillStyle = col; c.fill(sh.body);
          c.globalAlpha = .45; c.fillStyle = st; c.fill(sh.streaks); c.globalAlpha = 1;
          // paint body: the dab itself, and the ridges the bristles leave
          h.setTransform(cs*L, sn*L, -sn*W, cs*W, x + ox, y + oy); h.fillStyle = hv; h.fill(sh.body); h.fillStyle = hs; h.fill(sh.streaks);
        }
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0); h.setTransform(1, 0, 0, 1, 0, 0); h.restore();
  }
};
PAT_NEW.decollage.pixels = true;
// the starting versions with a print on trial take its curated settings, then their own
/* ---- prints added 2026-12-01: cinta (gaffer tape), serigrafia (screen print) ---- */
/* ---- printed interventions C: Cinta de escenario, Serigrafía desfasada ---- */
// consecutive seeds of the page's LCG start out in step; scramble the seed first
function pc_rng(seed){ const r = rng((Math.imul((seed ^ 0x9e3779b9) >>> 0, 2654435761) >>> 0) || 1); r(); r(); return r; }
// draw fn at every copy of a shape that reaches into the tile (x, y its centre, R its reach)
function pc_wrap(c, S, x, y, R, fn){
  for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]){
    const cx = x + ox, cy = y + oy;
    if (cx + R < 0 || cx - R > S || cy + R < 0 || cy - R > S) continue;
    c.save(); c.translate(cx, cy); fn(c); c.restore();
  }
}

/* Cinta de escenario: gaffer and paper masking tape stuck on by hand, the way crews and players label their gear.
   Strips mostly square to the instrument (a little off, as hands lay them), some crossing; every end torn, never cut;
   gaffer's cloth weave, masking tape's crepe, a few wrinkles, some ends lifting. Marker notes on many of them. */
const pc_TAPES = [
  {k:'g', c:'#1b1b1c', w:5,   p:.3},  {k:'g', c:'#f1f0ea', w:5,   p:.12}, {k:'g', c:'#6b6d70', w:5,   p:.08},
  {k:'g', c:'#e8f23a', w:2.5, p:.08}, {k:'g', c:'#ff7a1c', w:2.5, p:.07}, {k:'g', c:'#ff4fa0', w:2.5, p:.06},
  {k:'m', c:'#e9dcb8', w:2.5, p:.17}, {k:'m', c:'#e6d7ae', w:4.8, p:.12}
];
const pc_NOTES = ['OSC 2 −7', 'NO TOCAR', 'FILTRO 4', 'SET 2', '440', 'GLIDE ON', 'CUTOFF ↑', 'MIX 3', 'RES 8', 'AFINAR!', 'KEY Dm', 'OUT 1',
  'TEMA 3', 'J.M.', 'BAJO', 'LEAD →', 'VCF 6½', 'SALA B', 'LFO LENTO', '← AMP', 'GIRA 74', 'OSC 3 OFF', 'NOISE 0', 'A-440 ✓', 'R.K.', 'PATCH 12'];
const pc_SETS = [['1 INTRO', '2 RUTA 9', '3 NOCHE', '4 FINAL'], ['1 BAJO', '2 TEMA 3', '3 BIS']];
function pc_strips(){
  if (pc_strips.cache) return pc_strips.cache;
  const r = pc_rng(7411), out = [], pick = () => { let p = r(), i = 0; while (i < pc_TAPES.length - 1 && p > pc_TAPES[i].p){ p -= pc_TAPES[i].p; i++; } return pc_TAPES[i]; };
  let note = Math.floor(r()*pc_NOTES.length), set = 0;
  // spread over the tile: one strip per cell of a 7 × 7 grid, the cells taken in a shuffled order, so any count is even
  const cells = Array.from({length: 49}, (_, k) => k);
  for (let k = cells.length - 1; k > 0; k--){ const j = Math.floor(r()*(k + 1)); [cells[k], cells[j]] = [cells[j], cells[k]]; }
  for (let i = 0; i < 44; i++){
    const T = pick(), axis = r(), ang = (axis < .5 ? 0 : axis < .9 ? Math.PI/2 : (r() < .5 ? 1 : -1)*(.35 + .4*r())) + (r() - .5)*.2;
    const short = r() < .22, len = short ? 4 + 4*r() : 9 + 22*Math.pow(r(), 1.2);
    const tear = () => Array.from({length: 7 + Math.floor(r()*6)}, () => r());
    const s = {x: (cells[i] % 7 + r())/7, y: (Math.floor(cells[i]/7) + r())/7, ang, len, T, w: T.w*(.92 + .16*r()), tearA: tear(), tearB: tear(), skewA: (r() - .5)*.5, skewB: (r() - .5)*.5,
      lift: r() < .32 ? (r() < .5 ? 1 : -1) : 0, shade: (r() - .5)*.12, wr: Array.from({length: 1 + Math.floor(r()*3)}, () => [r(), (r() - .5)*.9, .4 + .6*r()]), seed: Math.floor(r()*1e9)};
    // what is written on it: about two strips in three carry a note; the odd wide paper strip a short setlist
    const q = r();
    if (T.k === 'm' && T.w > 4 && !short && q < .45){ s.set = pc_SETS[set++ % pc_SETS.length]; }
    else if (q < .66){ s.note = pc_NOTES[note++ % pc_NOTES.length]; s.noteAt = .3 + .4*r(); s.tilt = (r() - .5)*.12; s.under = r() < .25; }
    out.push(s);
  }
  return pc_strips.cache = out;
}
// the outline of a strip, centred on (0,0) along x: long edges a touch uneven, both ends torn in a ragged zigzag
function pc_stripPath(c, L, W, s){
  const h = W/2, tooth = W*.05;
  const end = (x0, dir, teeth, skew) => {
    const n = teeth.length, pts = [];
    for (let k = 0; k <= n; k++){
      const t = k/n, y = -h + t*W, base = x0 + dir*skew*(t - .5)*W*.6;
      const j = k === 0 || k === n ? 0 : (k % 2 ? 1 : -.4)*tooth*(.5 + teeth[k - 1]) + (teeth[(k + 3) % n] - .5)*tooth;
      pts.push([base + dir*j, y]);
    }
    return pts;
  };
  const A = end(-L/2, -1, s.tearA, s.skewA), B = end(L/2, 1, s.tearB, s.skewB);
  c.beginPath(); c.moveTo(A[0][0], A[0][1]);
  c.lineTo(B[0][0], -h + W*.004);
  for (const p of B) c.lineTo(p[0], p[1]);
  c.lineTo(A[A.length - 1][0], h - W*.004);
  for (let k = A.length - 1; k >= 0; k--) c.lineTo(A[k][0], A[k][1]);
  c.closePath();
}
PAT_NEW.cinta = {
  size: 2048, own: true, medium: 'vinilo', escala: [25, 80, 45], densidad: 50, grosor: 50, angulo: true,
  draw(c, h, S, t){
    const strips = pc_strips(), n = Math.round(lerp(5, 30, t.densidad/100)), cm = S/45, wk = lerp(.75, 1.3, t.grosor/100);
    const fontOK = !document.fonts || document.fonts.check('40px "Permanent Marker"');
    const MARK = fontOK ? '"Permanent Marker", "Marker Felt", cursive' : '"Marker Felt", "Chalkboard SE", cursive';
    for (let i = 0; i < n; i++){
      const s = strips[i], T = s.T, L = s.len*cm, W = s.w*cm*wk, gaffer = T.k === 'g';
      const R = L/2 + W, x = s.x*S, y = s.y*S, rr = pc_rng(s.seed);
      const dark = lum(T.c) < .35, base = mix(T.c, s.shade > 0 ? '#ffffff' : '#000000', Math.abs(s.shade));
      // weave or crepe, laid once for this strip
      const lines = [];
      if (gaffer){ for (let u = -L/2; u < L/2; u += 3.2) lines.push([u, 0]); for (let v = -W/2; v < W/2; v += 3.2) lines.push([v, 1]); }
      else for (let u = -L/2; u < L/2; u += 5 + 4*rr()) lines.push([u, 2, (rr() - .5)*.25]);
      const lifted = s.lift ? L*(.08 + .07*rr()) : 0;
      // the body of the tape, layer on layer
      pc_wrap(h, S, x, y, R, cc => {
        cc.rotate(s.ang); pc_stripPath(cc, L, W, s);
        cc.globalCompositeOperation = 'lighter'; cc.fillStyle = gaffer ? 'rgb(58,58,58)' : 'rgb(44,44,44)'; cc.fill();
        if (lifted){
          cc.save(); cc.clip();
          const x0 = s.lift > 0 ? L/2 - lifted : -L/2 + lifted, g = cc.createLinearGradient(x0, 0, x0 + s.lift*lifted, 0);
          g.addColorStop(0, 'rgba(70,70,70,0)'); g.addColorStop(1, 'rgba(70,70,70,1)');
          cc.fillStyle = g; cc.fillRect(-L, -W, 2*L, 2*W); cc.restore();
        }
      });
      pc_wrap(c, S, x, y, R, cc => {
        cc.rotate(s.ang);
        // its shadow on what is under it, longer under a lifted end
        cc.save(); pc_stripPath(cc, L, W, s); cc.shadowColor = 'rgba(0,0,0,.35)'; cc.shadowBlur = W*.06; cc.shadowOffsetX = W*.02; cc.shadowOffsetY = W*.035;
        cc.fillStyle = base; cc.fill(); cc.restore();
        cc.save(); pc_stripPath(cc, L, W, s); cc.clip();
        // light across the width (the tape is not perfectly flat) and along it
        let g = cc.createLinearGradient(0, -W/2, 0, W/2);
        g.addColorStop(0, rgba('#ffffff', gaffer ? .1 : .14)); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, rgba('#000000', .12));
        cc.fillStyle = g; cc.fillRect(-L, -W, 2*L, 2*W);
        cc.lineWidth = gaffer ? 1 : 1.4;
        if (gaffer){
          cc.strokeStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; cc.beginPath();
          for (const [p, o] of lines){ if (o === 0){ cc.moveTo(p, -W/2); cc.lineTo(p, W/2); } else { cc.moveTo(-L/2, p); cc.lineTo(L/2, p); } }
          cc.stroke();
        } else {
          cc.strokeStyle = 'rgba(120,96,52,.12)'; cc.beginPath();
          for (const [p, , sk] of lines){ cc.moveTo(p, -W/2); cc.quadraticCurveTo(p + sk*W, 0, p + sk*W*.4, W/2); }
          cc.stroke();
        }
        // wrinkles: soft creases where it was pressed down unevenly
        for (const [u, sk, a] of s.wr){
          const px = (u - .5)*L*.9, wg = cc.createLinearGradient(px - W*.06, 0, px + W*.06, 0);
          wg.addColorStop(0, 'rgba(0,0,0,0)'); wg.addColorStop(.45, rgba('#000000', .16*a)); wg.addColorStop(.55, rgba('#ffffff', .14*a)); wg.addColorStop(1, 'rgba(255,255,255,0)');
          cc.save(); cc.translate(px, 0); cc.transform(1, 0, sk, 1, 0, 0); cc.translate(-px, 0); cc.fillStyle = wg; cc.fillRect(px - W*.1, -W, W*.2, 2*W); cc.restore();
        }
        // a lifted end catches the light and leaves the surface
        if (lifted){
          const x0 = s.lift > 0 ? L/2 - lifted : -L/2 + lifted, lg = cc.createLinearGradient(x0, 0, x0 + s.lift*lifted, 0);
          lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, rgba('#ffffff', dark ? .2 : .3));
          cc.fillStyle = lg; cc.fillRect(-L, -W, 2*L, 2*W);
        }
        // the torn fibres at the ends
        cc.strokeStyle = gaffer ? (dark ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.15)') : 'rgba(255,250,235,.5)'; cc.lineWidth = 1.2;
        cc.beginPath();
        for (const sgn of [-1, 1]) for (let k = 0; k < 9; k++){ const yy = -W/2 + (k + rr())/9*W, xx = sgn*L/2; cc.moveTo(xx - sgn*W*.06, yy); cc.lineTo(xx + sgn*W*.02, yy + (rr() - .5)*4); }
        cc.stroke();
        // marker on it
        const ink = dark ? (rr() < .7 ? '#f2f1ea' : '#ffe14a') : (T.c === '#ff4fa0' || T.c === '#ff7a1c' ? '#1a1a1a' : (rr() < .85 ? '#161616' : '#c2221f'));
        cc.fillStyle = cc.strokeStyle = ink; cc.textBaseline = 'middle'; cc.lineCap = 'round';
        if (s.note){
          let fs = W*(gaffer ? .55 : .62); cc.font = `${fs}px ${MARK}`;
          const tw = cc.measureText(s.note).width, maxW = L*.78; if (tw > maxW){ fs *= maxW/tw; cc.font = `${fs}px ${MARK}`; }
          const w2 = Math.min(tw, maxW), cx = (s.noteAt - .5)*(L - w2)*.9;
          cc.save(); cc.translate(cx, W*.03); cc.rotate(s.tilt); cc.globalAlpha = .92; cc.textAlign = 'center'; cc.fillText(s.note, 0, 0);
          if (s.under){ cc.lineWidth = Math.max(2, fs*.08); cc.beginPath(); cc.moveTo(-w2*.48, fs*.48); cc.quadraticCurveTo(0, fs*.58, w2*.5, fs*.44); cc.stroke(); }
          cc.restore();
        } else if (s.set){
          // a setlist written along a wide paper strip, read with the instrument turned
          const fs = W*.2; cc.font = `${fs}px ${MARK}`; cc.textAlign = 'left'; cc.globalAlpha = .9;
          s.set.forEach((ln, k) => cc.fillText(ln, -L/2 + W*.35 + k*(L - W*.6)/s.set.length, (k % 2 ? .1 : -.12)*W));
          cc.globalAlpha = 1;
        }
        cc.restore();
      });
    }
  }
};

/* Serigrafía desfasada: a screen print / risograph poster of my own, in four inks (fluorescent pink, blue, yellow, black),
   each a halftone screen at its own angle building bold shapes (blobs, a sun, type-like strokes, bars), each layer
   printed a little off register, overprinting into new colours where they cross, with uneven coverage and specks.
   The screens are lattices that close on the tile, so it repeats without a seam at any angle. */
const pc_INKS = [
  {c:'#ffe600', a:[1, 0], off:[-9, 14]},     // yellow, 0°
  {c:'#ff3d8b', a:[2, 1], off:[16, -6]},     // fluorescent pink, ~27°
  {c:'#0a78c8', a:[1, 2], off:[-14, -12]},   // blue, ~63°
  {c:'#1d1d1f', a:[1, 1], off:[5, 7]}        // black, 45°
];
// the shapes of each ink, drawn white-on-black at a quarter size: how much ink (0..1) each spot asks for
function pc_seriShapes(layer, dens){
  const Q = 512, cv = document.createElement('canvas'); cv.width = cv.height = Q;
  const x = cv.getContext('2d'), r = pc_rng(9100 + layer*131), n = Math.round(lerp(2, 7, dens/100));
  x.fillStyle = '#000'; x.fillRect(0, 0, Q, Q); x.lineCap = 'round'; x.lineJoin = 'round';
  const blob = (cx, cy, R) => pc_wrap(x, Q, cx, cy, R*1.6, cc => {
    // a soft lump: a few overlapping discs, densest in the middle, so the dots shrink toward its edge
    for (let k = 0; k < 5; k++){ const a = k/5*6.283 + r()*.8, d = R*.45*r(), rr = R*(.55 + .4*r());
      const g = cc.createRadialGradient(Math.cos(a)*d, Math.sin(a)*d, 0, Math.cos(a)*d, Math.sin(a)*d, rr);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.7, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      cc.globalCompositeOperation = 'lighten'; cc.fillStyle = g; cc.beginPath(); cc.arc(Math.cos(a)*d, Math.sin(a)*d, rr, 0, 6.283); cc.fill(); }
  });
  for (let i = 0; i < n; i++){
    const cx = r()*Q, cy = r()*Q, R = Q*(.08 + .12*r());
    if (layer === 0){
      // yellow: a sun with a falling tone, and a wide band across
      if (i % 2 === 0) pc_wrap(x, Q, cx, cy, R*1.4, cc => { const g = cc.createRadialGradient(0, 0, 0, 0, 0, R*1.3); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#bbb'); g.addColorStop(1, 'rgba(0,0,0,0)'); cc.fillStyle = g; cc.beginPath(); cc.arc(0, 0, R*1.3, 0, 6.283); cc.fill(); });
      else pc_wrap(x, Q, cx, cy, Q*.6, cc => { cc.rotate(-.5 + r()*.3); const g = cc.createLinearGradient(-Q*.5, 0, Q*.5, 0); g.addColorStop(0, '#333'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#555'); cc.fillStyle = g; cc.fillRect(-Q*.55, -R*.35, Q*1.1, R*.7); });
    } else if (layer === 1){
      // pink: organic lumps and a fat open ring
      if (i % 3 === 2) pc_wrap(x, Q, cx, cy, R*1.3, cc => { cc.strokeStyle = 'rgba(255,255,255,.85)'; cc.lineWidth = R*.35; cc.beginPath(); cc.arc(0, 0, R, r()*3, r()*3 + 4.2); cc.stroke(); });
      else blob(cx, cy, R*1.2);
    } else if (layer === 2){
      // blue: fragments of big invented letters, fat strokes
      const k = i % 3;
      pc_wrap(x, Q, cx, cy, R*1.6, cc => {
        cc.rotate((r() - .5)*.6); cc.strokeStyle = '#fff'; cc.lineWidth = R*.42;
        cc.beginPath();
        if (k === 0){ cc.moveTo(-R*.6, R); cc.lineTo(-R*.6, -R*.4); cc.arc(0, -R*.4, R*.6, Math.PI, 0); cc.lineTo(R*.6, R); }
        else if (k === 1){ cc.moveTo(R*.7, -R*.8); cc.bezierCurveTo(-R*1.2, -R*1.1, R*1.2, R*1.1, -R*.7, R*.8); }
        else { cc.moveTo(-R, -R*.5); cc.lineTo(R, -R*.5); cc.moveTo(0, -R*.5); cc.lineTo(0, R); }
        cc.stroke();
      });
    } else {
      // black: short heavy bars, a few rings and dots, a key line
      const k = i % 3;
      pc_wrap(x, Q, cx, cy, R*1.2, cc => {
        cc.rotate(r()*3.14); cc.fillStyle = cc.strokeStyle = '#fff';
        if (k === 0) for (let b = 0; b < 4; b++) cc.fillRect(-R*.8 + b*R*.45, -R*.5, R*.18, R);
        else if (k === 1){ cc.lineWidth = R*.08; cc.beginPath(); cc.arc(0, 0, R*.7, 0, 6.283); cc.stroke(); cc.beginPath(); cc.arc(0, 0, R*.18, 0, 6.283); cc.fill(); }
        else { cc.lineWidth = R*.12; cc.beginPath(); cc.moveTo(-R, R*.3); cc.lineTo(R, -R*.3); cc.stroke(); }
      });
    }
  }
  const d = x.getImageData(0, 0, Q, Q).data, T = new Float32Array(Q*Q);
  for (let i = 0; i < Q*Q; i++) T[i] = d[4*i]/255;
  return T;
}
PAT_NEW.serigrafia = {
  size: 2048, own: true, medium: 'tinta', escala: [25, 80, 50], densidad: 50, grosor: 45, angulo: true, pixels: true, lores: true,
  draw(c, h, S, t){
    // sizes are in pixels of the full 2048 tile; u2 scales them for the 512 draft
    const u2 = S/2048, Q = 512, q = Q/S, cell = lerp(11, 28, t.grosor/100)*u2;
    // uneven ink: the squeegee leaves some passes thinner
    const nz = (() => { const r = pc_rng(733), G = 16, g = new Float32Array(G*G); for (let i = 0; i < g.length; i++) g[i] = r();
      return (x, y) => { const fx = x/S*G, fy = y/S*G, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx*tx*(3 - 2*tx), sy = ty*ty*(3 - 2*ty);
        const a = g[((y0 % G + G) % G)*G + ((x0 % G + G) % G)], b = g[((y0 % G + G) % G)*G + (((x0 + 1) % G + G) % G)], cc = g[(((y0 + 1) % G + G) % G)*G + ((x0 % G + G) % G)], d = g[(((y0 + 1) % G + G) % G)*G + (((x0 + 1) % G + G) % G)];
        return (a + (b - a)*sx) + ((cc + (d - cc)*sx) - (a + (b - a)*sx))*sy; }; })();
    const L = pc_INKS.map((ink, li) => {
      const [a, b] = ink.a, LL = a*a + b*b, K = Math.max(1, Math.round(S/(cell*Math.sqrt(LL)))), u = S/(K*LL);
      return {ink: rgb(ink.c).map(v => v/255), a, b, K, u, T: pc_seriShapes(li, t.densidad), ox: ink.off[0]*u2, oy: ink.off[1]*u2, rmax: S/(K*Math.sqrt(LL))*.5*1.08};
    });
    // each screen stamps its dots into its own coverage layer: every lattice point whose centre falls in the tile, once,
    // a disc sized by how much ink its spot asks for (antialiased, wrapped at the edges)
    const N = S*S, COV = L.map(() => new Uint8Array(N));
    L.forEach((l, li) => {
      const cv = COV[li], KL = l.K, uMax = (l.a + l.b)*KL, vMin = -l.b*KL, vMax = l.a*KL;
      for (let iu = 0; iu <= uMax; iu++) for (let iv = vMin; iv <= vMax; iv++){
        const cx = l.u*(iu*l.a - iv*l.b), cy = l.u*(iu*l.b + iv*l.a);
        if (cx < 0 || cx >= S || cy < 0 || cy >= S) continue;
        let sx = Math.round((cx - l.ox)*q) % Q, sy = Math.round((cy - l.oy)*q) % Q; if (sx < 0) sx += Q; if (sy < 0) sy += Q;
        const tone = l.T[sy*Q + sx]; if (tone < .04) continue;
        const rad = l.rmax*Math.sqrt(Math.min(1, tone*(.82 + .3*nz(cx, cy)))), R = Math.ceil(rad + 1);
        for (let dy = -R; dy <= R; dy++){
          const py = Math.floor(cy) + dy, yy = ((py % S) + S) % S, ey = py + .5 - cy;
          for (let dx = -R; dx <= R; dx++){
            const px = Math.floor(cx) + dx, ex = px + .5 - cx, cov = rad - Math.sqrt(ex*ex + ey*ey) + .5;
            if (cov <= 0) continue;
            const k = yy*S + ((px % S) + S) % S, v = cov >= 1 ? 255 : 255*cov;
            if (v > cv[k]) cv[k] = v;
          }
        }
      }
    });
    // overprint: the inks multiply where they cross, as on paper
    const img = c.createImageData(S, S), D = img.data, ik = L.map(l => l.ink.map(v => 1 - v));
    for (let k = 0, j = 0; k < N; k++, j += 4){
      let mr = 1, mg = 1, mb = 1, keep = 1;
      for (let li = 0; li < 4; li++){
        const v = COV[li][k]; if (!v) continue;
        const cov = v/255, I = ik[li];
        mr *= 1 - cov*I[0]; mg *= 1 - cov*I[1]; mb *= 1 - cov*I[2]; keep *= 1 - cov;
      }
      const A = 1 - keep;
      if (A <= 0) continue;
      // the colour that, laid at this coverage over white, gives the overprint
      D[j] = 255*Math.min(1, Math.max(0, (mr - keep)/A)); D[j + 1] = 255*Math.min(1, Math.max(0, (mg - keep)/A)); D[j + 2] = 255*Math.min(1, Math.max(0, (mb - keep)/A)); D[j + 3] = 255*A;
    }
    // specks of stray ink and a few hairs of dust in the screen
    // (as faint in the 512 draft as a speck of the full tile looks once shrunk to it)
    const r = pc_rng(5501), sa = Math.round(200*Math.min(1, u2*u2));
    for (let k = 0; k < 900; k++){
      const l = L[Math.floor(r()*L.length)], x = Math.floor(r()*S), y = Math.floor(r()*S), s2 = r() < .9 ? 1 : 2;
      for (let dy = 0; dy < s2; dy++) for (let dx = 0; dx < s2; dx++){ const j = 4*(((y + dy) % S)*S + ((x + dx) % S)); D[j] = 255*l.ink[0]; D[j + 1] = 255*l.ink[1]; D[j + 2] = 255*l.ink[2]; D[j + 3] = sa; }
    }
    c.putImageData(img, 0, 0);
  }
};
/* ---- prints added 2026-12-01: partitura (graphic score), dazzle ---- */
// a seed scrambled before the page's LCG, so neighbouring seeds don't start in step
function pd_rng(seed){
  let h = seed >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
  const r = rng(h || 1); r(); return r;
}
// draw fn at (x, y) and again across the tile's edges wherever a mark within m of an edge would cross it
function pd_wrap(S, x, y, m, fn){
  const xs = [0], ys = [0];
  if (x < m) xs.push(S); if (x > S - m) xs.push(-S);
  if (y < m) ys.push(S); if (y > S - m) ys.push(-S);
  for (const dx of xs) for (const dy of ys) fn(x + dx, y + dy);
}

/* Partitura gráfica: an original graphic score. Five systems run across the tile, each a few thin lines that bend,
   split and stop; along them the music is written in a fine pen: noteheads and chords, beamed groups, dot clusters,
   glissandi, hairpins, slurs, open circles and squares, small spirals, fermatas, tremolo slashes, barlines, numbers and
   dynamics in an italic serif, and here and there a heavier gesture. Every event has a fixed rank, so densidad adds or
   removes events without reshuffling the page. White marks; the page inks them. */
PAT_NEW.partitura = {
  size: 2048, own: false, medium: 'tinta', escala: [30, 90, 50], densidad: 60, grosor: 35, angulo: true,
  draw(c, h, S, t){
    const r = pd_rng(4407), keep = .12 + .88*t.densidad/100, lw = lerp(1.8, 5.6, t.grosor/100), Z = 1.9;
    const SERIF = '"Instrument Serif", Georgia, "Times New Roman", serif';
    c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
    const SYS = 4, band = S/SYS;
    for (let s = 0; s < SYS; s++){
      const yc = (s + .5)*band + (r() - .5)*band*.18;
      const n = 1 + Math.floor(r()*5), sp = 24 + r()*18, A = r()*34, m = 1 + Math.floor(r()*2), ph = r()*6.283;
      const yAt = (k, x) => yc + (k - (n - 1)/2)*sp + A*Math.sin(x/S*6.283*m + ph);
      // the lines: most run all the way (periodic, so they meet themselves across the edge), some stop and start
      for (let k = 0; k < n; k++){
        c.lineWidth = lw*(.55 + .2*r());
        const full = r() < .55, x0 = r()*S, len = S*(.25 + .55*r());
        c.beginPath();
        if (full){ for (let x = -40; x <= S + 40; x += 16){ const y = yAt(k, x); x === -40 ? c.moveTo(x, y) : c.lineTo(x, y); } }
        else {
          for (const dx of [0, -S]) { let first = true; for (let x = x0; x <= x0 + len; x += 16){ const X = x + dx, y = yAt(k, x); if (first){ c.moveTo(X, y); first = false; } else c.lineTo(X, y); } }
        }
        c.stroke();
        // a line that splits: a branch peels away along a curve and fades out
        if (r() < .3){
          const bx = r()*S, dir = r() < .5 ? -1 : 1, bl = 200 + r()*400, by = yAt(k, bx), bd = dir*(30 + r()*50);
          pd_wrap(S, bx, by, bl + 60, (X, Y) => { c.lineWidth = lw*.6; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + bl*.5, Y, X + bl, Y + bd); c.stroke(); });
        }
      }
      // the music along the system, left to right, with rests between phrases
      let x = r()*60;
      while (x < S){
        const rank = r(), kind = r(), dx = x, k = Math.floor(r()*n), yl = yAt(k, x), up = r() < .5 ? -1 : 1;
        const off = (r() - .5)*sp*(n + 3), y = yl + off;
        const big = r() < .08;   // a heavier gesture now and then
        const ev = {kind, x: dx, y, up, big, a: r(), b: r(), d: r(), e: r(), f: r()};
        x += 48 + Math.pow(r(), 1.7)*230 + (r() < .1 ? 300 : 0);
        if (rank > keep) continue;
        pd_wrap(S, ev.x, ev.y, 820, (X, Y) => { c.save(); c.translate(X, Y); c.scale(Z, Z); pd_event(c, ev, 0, 0, lw*1.15/Z, sp/Z, SERIF); c.restore(); });
      }
    }
  }
};
function pd_note(c, x, y, s, filled, lw){
  c.save(); c.translate(x, y); c.rotate(-.38); c.beginPath(); c.ellipse(0, 0, 9*s, 6.4*s, 0, 0, 6.283);
  if (filled) c.fill(); else { c.lineWidth = lw*.9; c.stroke(); } c.restore();
}
function pd_event(c, ev, X, Y, lw, sp, SERIF){
  const {kind, up, big, a, b, d, e, f} = ev, W = lw*(big ? 3.4 : 1);
  c.lineWidth = W;
  if (kind < .16){                                   // a note or a small chord, with its stem
    const m = 1 + (a < .45 ? 0 : Math.floor(b*3)), s = .9 + .35*d;
    for (let i = 0; i < m; i++) pd_note(c, X + (i % 2)*4, Y - i*sp*.55, s, e > .25, lw);
    c.lineWidth = lw; c.beginPath(); c.moveTo(X + 8*s, Y); c.lineTo(X + 8*s, Y + up*(55 + 35*f) - (up < 0 ? (m - 1)*sp*.55 : 0)); c.stroke();
    if (f > .7){ c.beginPath(); c.moveTo(X + 8*s, Y + up*(55 + 35*f)); c.quadraticCurveTo(X + 22*s, Y + up*(40 + 30*f), X + 20*s, Y + up*(20 + 25*f)); c.stroke(); }
  } else if (kind < .27){                            // a beamed group: stems tied by a thick beam
    const m = 2 + Math.floor(a*4), gap = 26 + 16*b, slope = (d - .5)*1.2, sy = Y + up*(70 + 20*e);
    for (let i = 0; i < m; i++){
      const nx = X + i*gap, ny = Y + (Math.sin(i*1.7 + a*6) )*sp*.8;
      pd_note(c, nx, ny, .95, true, lw);
      c.lineWidth = lw; c.beginPath(); c.moveTo(nx + 8, ny); c.lineTo(nx + 8, sy + i*gap*slope*.3); c.stroke();
    }
    c.lineWidth = lw*(3.6 + (big ? 2 : 0)); c.beginPath(); c.moveTo(X + 8, sy); c.lineTo(X + 8 + (m - 1)*gap, sy + (m - 1)*gap*slope*.3); c.stroke();
    if (f > .5){ c.lineWidth = lw*2.4; c.beginPath(); c.moveTo(X + 8, sy - up*10); c.lineTo(X + 8 + (m - 1)*gap*.6, sy - up*10 + (m - 1)*gap*.6*slope*.3); c.stroke(); }
  } else if (kind < .38){                            // a cluster of dots
    const m = 4 + Math.floor(a*12), R = 14 + 34*b;
    const rr = pd_rng(Math.floor(a*1e6) + 17);
    for (let i = 0; i < m; i++){ const an = rr()*6.283, rad = R*Math.sqrt(rr()); c.beginPath(); c.arc(X + Math.cos(an)*rad*1.6, Y + Math.sin(an)*rad, 2 + 3*rr()*(big ? 2 : 1), 0, 6.283); c.fill(); }
  } else if (kind < .48){                            // a glissando, sometimes wavering
    const L = 130 + 300*a, dy = (b - .5)*sp*7, wav = d > .55;
    c.lineWidth = lw*(big ? 2.5 : .85); c.beginPath(); c.moveTo(X, Y);
    for (let i = 1; i <= 40; i++){ const u = i/40, px = X + L*u, py = Y + dy*(u*u*(3 - 2*u)) + (wav ? Math.sin(u*6.283*(3 + 4*e))*6 : 0); c.lineTo(px, py); }
    c.stroke(); pd_note(c, X, Y, .8, true, lw);
  } else if (kind < .56){                            // a hairpin, opening or closing
    const L = 110 + 190*a, o = 12 + 12*b, cresc = d < .5;
    c.lineWidth = lw*.9; c.beginPath();
    if (cresc){ c.moveTo(X + L, Y - o); c.lineTo(X, Y); c.lineTo(X + L, Y + o); } else { c.moveTo(X, Y - o); c.lineTo(X + L, Y); c.lineTo(X, Y + o); }
    c.stroke();
  } else if (kind < .63){                            // a slur over a phrase
    const L = 90 + 220*a; c.lineWidth = lw*.85; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + L*.25, Y + up*(24 + 30*b), X + L*.75, Y + up*(24 + 30*b), X + L, Y); c.stroke();
  } else if (kind < .7){                             // open circles and squares
    const s = 6 + 11*a;
    if (b < .55){ c.beginPath(); c.arc(X, Y, s, 0, 6.283); d < .3 ? c.fill() : c.stroke(); }
    else { c.save(); c.translate(X, Y); c.rotate((e - .5)*.6); d < .4 ? c.fillRect(-s, -s, 2*s, 2*s) : c.strokeRect(-s, -s, 2*s, 2*s); c.restore(); }
    if (f > .6){ c.lineWidth = lw*.8; c.beginPath(); c.moveTo(X + s + 3, Y); c.lineTo(X + s + 40 + 60*f, Y + (f - .8)*40); c.stroke(); }
  } else if (kind < .75){                            // a small spiral
    const R = 10 + 22*a, turns = 2 + 2*b; c.lineWidth = lw*.8; c.beginPath();
    for (let i = 0; i <= 90; i++){ const u = i/90, an = u*turns*6.283, rad = R*u; const px = X + Math.cos(an)*rad, py = Y + Math.sin(an)*rad; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  } else if (kind < .83){                            // a dynamic or a number, in an italic serif
    const words = ['pp', 'ppp', 'p', 'mp', 'mf', 'f', 'ff', 'sfz', 'fp', 'ppp', 'pp'], nums = ['3', '5', '7', '11', '13', '5:4', '7"', "12''", '½'];
    const txt = d < .7 ? words[Math.floor(a*words.length)] : nums[Math.floor(a*nums.length)];
    c.font = `italic ${Math.round((d < .7 ? 40 : 30)*(big ? 1.4 : 1))}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, X, Y + up*sp*1.6);
  } else if (kind < .87){                            // a fermata
    const R = 15 + 6*a; c.lineWidth = lw; c.beginPath(); c.arc(X, Y - up*4, R, up < 0 ? 0 : Math.PI, up < 0 ? Math.PI : 6.283, up < 0); c.stroke();
    c.beginPath(); c.arc(X, Y - up*(4 + R*.35), 3.2, 0, 6.283); c.fill();
  } else if (kind < .91){                            // tremolo slashes
    c.lineWidth = lw*3; for (let i = 0; i < 2 + Math.floor(a*2); i++){ c.beginPath(); c.moveTo(X - 12, Y + i*11 + 6); c.lineTo(X + 12, Y + i*11 - 6); c.stroke(); }
  } else if (kind < .95){                            // a barline across the system, now and then a double one
    const L = sp*(2.2 + 2*a); c.lineWidth = lw*(b < .2 ? 3.2 : 1); c.beginPath(); c.moveTo(X, Y - L); c.lineTo(X, Y + L); c.stroke();
    if (b > .75){ c.lineWidth = lw*3.2; c.beginPath(); c.moveTo(X + 9, Y - L); c.lineTo(X + 9, Y + L); c.stroke(); }
  } else {                                           // a heavier gesture: a broad pen stroke sweeping through
    const L = 160 + 280*a, dy = (b - .5)*sp*6; c.lineWidth = lw*(4 + 4*d); c.beginPath(); c.moveTo(X, Y);
    c.bezierCurveTo(X + L*.3, Y - dy, X + L*.6, Y + dy*1.3, X + L, Y + dy*.4); c.stroke();
  }
}

/* Dazzle: the tile cut into a few large wedges along straight seams (a wrapped Voronoi of a few points), each wedge
   painted its own way: parallel stripes at a strong angle, zigzags, bands that converge toward a point outside it,
   curved sweeps, or a flat field. About half the surface is marked, at full contrast, so the volume breaks up.
   densidad = how many wedges, grosor = how wide the stripes. Drawn pixel by pixel (edges antialiased). */
PAT_NEW.dazzle = {
  size: 2048, own: false, medium: 'pintura', escala: [30, 110, 62], densidad: 35, grosor: 50, angulo: true, pixels: true, lores: true,
  draw(c, h, S, t){
    const r = pd_rng(1917), MAXC = 16, seeds = [];
    for (let i = 0; i < MAXC; i++){
      const ang = [0, 30, 45, 60, 90, 120, 135, 150, 20, 70, 110, 160][Math.floor(r()*12)]*Math.PI/180 + (r() - .5)*.12;
      const roll = r(), type = roll < .4 ? 0 : roll < .58 ? 1 : roll < .7 ? 2 : roll < .8 ? 3 : 4;
      seeds.push({x: r()*S, y: r()*S, ang, type, per: .6 + 1.1*r(), duty: .42 + .18*r(), ph: r(), zA: .15 + .35*r(), zP: 1.5 + 3*r(),
        va: r()*6.283, vr: .55 + .4*r(), k: 7 + Math.floor(r()*10), solid: r() < .5 ? 1 : 0, cr: 1.2 + 2*r()});
    }
    const n = Math.round(lerp(5, MAXC, t.densidad/100)), P0 = lerp(34, 150, t.grosor/100)*S/2048;   // px of the 2048 tile
    // per wedge, worked out once: its direction, stripe period and vanishing point
    for (const sd of seeds){ sd.ca = Math.cos(sd.ang); sd.sa = Math.sin(sd.ang); sd.P = P0*sd.per; sd.fx = Math.cos(sd.va)*sd.vr*S; sd.fy = Math.sin(sd.va)*sd.vr*S; sd.zw = sd.P*sd.zP; sd.k4 = sd.k*4/6.283; sd.cp = sd.P*sd.cr; }
    const img = c.createImageData(S, S), D = img.data, half = S/2;
    const wd = (a) => a > half ? a - S : a < -half ? a + S : a;
    // the coverage of one wedge's paint at a point, local coordinates (qx, qy) from its seed, antialiased by ~1px
    const paint = (sd, qx, qy) => {
      const u = qx*sd.ca + qy*sd.sa, P = sd.P;
      let w, scale = P;
      if (sd.type === 0) w = u/P + sd.ph;
      else if (sd.type === 1){ const v = (qy*sd.ca - qx*sd.sa)/sd.zw, tri = Math.abs(v - Math.floor(v) - .5)*2; w = (u + tri*sd.zw*sd.zA)/P + sd.ph; }
      else if (sd.type === 2){ const ox = qx - sd.fx, oy = qy - sd.fy, rad = Math.sqrt(ox*ox + oy*oy); w = Math.atan2(oy, ox)*sd.k4 + sd.ph; scale = rad/sd.k4; }
      else if (sd.type === 3){ const ox = qx - sd.fx*.8, oy = qy - sd.fy*.8; w = Math.sqrt(ox*ox + oy*oy)/sd.cp + sd.ph; scale = sd.cp; }
      else return sd.solid;
      const fr = w - Math.floor(w), dist = (fr < sd.duty ? Math.min(fr, sd.duty - fr) : -Math.min(fr - sd.duty, 1 - fr))*scale;
      return Math.min(1, Math.max(0, dist + .5));
    };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){
      let i1 = 0, i2 = 0, d1 = 1e18, d2 = 1e18, q1x = 0, q1y = 0, q2x = 0, q2y = 0;
      for (let i = 0; i < n; i++){
        const sd = seeds[i], qx = wd(x - sd.x), qy = wd(y - sd.y), dd = qx*qx + qy*qy;
        if (dd < d1){ d2 = d1; i2 = i1; q2x = q1x; q2y = q1y; d1 = dd; i1 = i; q1x = qx; q1y = qy; }
        else if (dd < d2){ d2 = dd; i2 = i; q2x = qx; q2y = qy; }
      }
      let a = paint(seeds[i1], q1x, q1y);
      // across the seam: blend the two wedges over a pixel, so the straight cut stays clean
      const s1 = seeds[i1], s2 = seeds[i2];
      if (d2 - d1 < 2*S){ const gx = wd(s2.x - s1.x), gy = wd(s2.y - s1.y), gl = Math.sqrt(gx*gx + gy*gy) || 1, e = (d2 - d1)/(2*gl); if (e < 1){ const b = paint(s2, q2x, q2y), wgt = .5 + .5*e; a = a*wgt + b*(1 - wgt); } }
      const j = 4*(y*S + x); D[j] = D[j + 1] = D[j + 2] = 255; D[j + 3] = 255*a;
    }
    c.putImageData(img, 0, 0);
  }
};
/* ---- prints added 2026-12-01: confeti, leopardo (animal print) ---- */
/* ---- printed interventions E: Confeti, Leopardo ---- */
// draw fn at every copy of (x, y) that reaches into the tile, so marks crossing an edge wrap round
function pe_wrap(S, x, y, reach, fn){
  for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]){
    const px = x + ox, py = y + oy;
    if (px < -reach || px > S + reach || py < -reach || py > S + reach) continue;
    fn(px, py);
  }
}
// an organic closed outline: radius wobbling with a few harmonics, optionally stretched along x
function pe_blob(c, x, y, R, r, stretch = 1, rough = .18, pts = 28){
  const h = [1, 2, 3, 5].map(k => [rough*(r() - .5)*(1.4/k), r()*6.283]);
  c.beginPath();
  for (let i = 0; i <= pts; i++){
    const a = i/pts*6.2832;
    let rr = R; for (let k = 0; k < h.length; k++) rr *= 1 + h[k][0]*Math.sin((k + 1)*a + h[k][1]);
    const px = x + Math.cos(a)*rr*stretch, py = y + Math.sin(a)*rr;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}

/* Confeti: the party is over and the confetti stayed on the case. Small pieces of tissue and glossy paper (rounds,
   squares, thin strips, the odd star or curl), a few in gold, silver and iridescent foil, dropped in drifts: thick in
   some places, a few loose pieces in others. Some overlap, some have curled up from the surface (a soft shadow under
   the lifted edge, the light catching it). Everything is decided up front in a fixed order, so densidad only adds or
   takes away pieces. */
const pe_CONF = ['#ff2f8e', '#18c6b8', '#ffd21f', '#ff7a1a', '#a6e22a', '#2448d8', '#ffffff', '#ff9cc3', '#8f5bff', '#ff4b3e'];
const pe_FOIL = [['#fff3b0', '#d9a32b', '#8a5a12'], ['#ffffff', '#c7ccd3', '#7c838c'], ['#ff9ee6', '#9ed8ff', '#c7ffb0']];
PAT_NEW.confeti = {
  size: 2048, own: true, medium: 'papel', escala: [15, 50, 25], densidad: 75, grosor: 50, angulo: true,
  draw(c, h, S, t){
    const P = this._pcs || (this._pcs = (() => {
      const r = rng(20260601), cl = Array.from({length: 14}, () => ({x: r()*S, y: r()*S, s: 120 + r()*260}));
      const list = [];
      for (let i = 0; i < 1050; i++){
        let x, y;
        if (r() < .62){ const k = cl[Math.floor(r()*cl.length)], a = r()*6.283, d = k.s*Math.sqrt(-2*Math.log(1 - r()*.999))*.55; x = k.x + Math.cos(a)*d; y = k.y + Math.sin(a)*d; }
        else { x = r()*S; y = r()*S; }
        const q = r(), kind = q < .38 ? 'o' : q < .62 ? 'sq' : q < .9 ? 'st' : q < .95 ? 'star' : 'sq2';
        const foil = r() < .1, col = pe_CONF[Math.floor(r()*pe_CONF.length)], fo = pe_FOIL[Math.floor(r()*pe_FOIL.length)];
        list.push({x: ((x % S) + S) % S, y: ((y % S) + S) % S, kind, rot: r()*6.283, sz: .6 + .6*r(), asp: .55 + .5*r(),
          curl: r() < .38 ? .35 + .65*r() : 0, ca: r()*6.283, foil, col, fo, sh: r(), wav: r()*6.283});
      }
      return list;
    })());
    // one piece about 1 cm across at the chosen grosor: the tile spans 25 cm at the default scale
    const cm = S/25, unit = cm*lerp(.65, 1.35, t.grosor/100);
    const n = Math.round(lerp(70, 1050, Math.pow(t.densidad/100, 1.3)));
    const path = (x, p, s) => {
      x.beginPath();
      if (p.kind === 'o'){ x.ellipse(0, 0, s*.5, s*.5*(.92 + .08*p.asp), 0, 0, 6.283); }
      else if (p.kind === 'sq'){ const w = s*.9, hh = s*.9*(.7 + .3*p.asp); x.rect(-w/2, -hh/2, w, hh); }
      else if (p.kind === 'st'){ const w = s*1.3, hh = s*.36*(.8 + .4*p.asp); x.rect(-w/2, -hh/2, w, hh); }
      else if (p.kind === 'star'){ for (let k = 0; k < 10; k++){ const a = -1.5708 + k*.6283, rr = k % 2 ? s*.24 : s*.55; k ? x.lineTo(Math.cos(a)*rr, Math.sin(a)*rr) : x.moveTo(Math.cos(a)*rr, Math.sin(a)*rr); } x.closePath(); }
      else { // a short curled ribbon, drawn as a filled wavy band
        const L = s*1.5, wd = s*.2;
        for (let k = 0; k <= 16; k++){ const u = k/16 - .5, yy = Math.sin(u*7 + p.wav)*s*.18; k ? x.lineTo(u*L, yy - wd/2) : x.moveTo(u*L, yy - wd/2); }
        for (let k = 16; k >= 0; k--){ const u = k/16 - .5, yy = Math.sin(u*7 + p.wav)*s*.18; x.lineTo(u*L, yy + wd/2); }
        x.closePath();
      }
    };
    h.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++){
      const p = P[i], s = unit*p.sz, reach = s*1.2;
      pe_wrap(S, p.x, p.y, reach, (px, py) => {
        // a soft contact shadow, longer under a curled piece: two offset layers, the wider one fainter (no blur filter, it is far too slow over hundreds of pieces)
        for (const [k, a] of [[1, .07 + .07*p.curl], [.55, .06 + .08*p.curl]]){
          c.save(); c.translate(px + s*k*(.05 + .09*p.curl), py + s*k*(.07 + .11*p.curl)); c.rotate(p.rot); c.scale(1 + .04*k, 1 + .04*k);
          path(c, p, s); c.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`; c.fill(); c.restore();
        }
        c.save(); c.translate(px, py); c.rotate(p.rot);
        path(c, p, s);
        if (p.foil){
          const g = c.createLinearGradient(-s*.5, -s*.5, s*.5, s*.5);
          g.addColorStop(0, p.fo[0]); g.addColorStop(.45, p.fo[1]); g.addColorStop(.6, p.fo[0]); g.addColorStop(1, p.fo[2]);
          c.fillStyle = g;
        } else c.fillStyle = p.col;
        c.fill();
        // paper body: a faint tone change across the piece, and on a curled one the lifted side catches the light
        const ga = c.createLinearGradient(Math.cos(p.ca)*s*.6, Math.sin(p.ca)*s*.6, -Math.cos(p.ca)*s*.6, -Math.sin(p.ca)*s*.6);
        ga.addColorStop(0, `rgba(255,255,255,${.06 + .38*p.curl})`); ga.addColorStop(.55, 'rgba(255,255,255,0)'); ga.addColorStop(1, `rgba(0,0,0,${.05 + .16*p.curl})`);
        c.fillStyle = ga; c.fill();
        if (!p.foil && p.sh < .5){ c.lineWidth = Math.max(1, s*.03); c.strokeStyle = 'rgba(0,0,0,.08)'; c.stroke(); }
        c.restore();
        // height: a thin layer per piece (overlaps stack up), the curled edge raised
        h.save(); h.translate(px, py); h.rotate(p.rot); path(h, p, s);
        h.fillStyle = 'rgb(46,46,46)'; h.fill();
        if (p.curl){
          const gh = h.createLinearGradient(Math.cos(p.ca)*s*.6, Math.sin(p.ca)*s*.6, 0, 0);
          gh.addColorStop(0, `rgb(${Math.round(150*p.curl)},${Math.round(150*p.curl)},${Math.round(150*p.curl)})`); gh.addColorStop(1, 'rgb(0,0,0)');
          h.fillStyle = gh; h.fill();
        }
        h.restore();
      });
    }
    h.globalCompositeOperation = 'source-over';
  }
};

/* Leopardo: the animal print, fashion side. The material's own color is the ground; this paints only the marks.
   Rosettes are open, irregular rings of three to five separate dark segments (fat commas and beans with a brushy,
   ragged edge, never touching each other) around an inner area only a shade warmer and darker than the ground. They
   vary from 1.5 to 4 cm, keep clear of one another, and small solid spots and dots fill the gaps between them. Laid
   out naturally (dart throwing, no grid), all a little stretched one way. Fixed order: densidad only adds or removes. */
const pe_LEO_DARK = ['#1a110b', '#120c08', '#0c0806', '#1f140c'];
// a closed outline whose radius follows fn(angle), traced finely so a brushy edge keeps its small wobbles
function pe_shape(c, n, fn){ c.beginPath(); for (let i = 0; i <= n; i++){ const [x, y] = fn(i/n); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }
PAT_NEW.leopardo = {
  size: 2048, own: true, medium: 'tinta', escala: [20, 70, 35], densidad: 55, grosor: 45, angulo: true,
  draw(c, h, S, t){
    const STR = 1.22, cm = S/35;
    const D = this._lay || (this._lay = (() => {
      const r = rng(4402917), ros = [], spots = [];
      const far = (x, y, R, list, k) => { for (const p of list){ let dx = Math.abs(x - p.x), dy = Math.abs(y - p.y); dx = Math.min(dx, S - dx)/STR; dy = Math.min(dy, S - dy); const m = (R + p.R)*k; if (dx*dx + dy*dy < m*m) return false; } return true; };
      for (let tries = 0; tries < 20000 && ros.length < 120; tries++){
        const R = cm*(.75 + 1.25*Math.pow(r(), 1.3)), x = r()*S, y = r()*S;   // radius .75–2 cm: rosettes 1.5–4 cm across
        if (!far(x, y, R, ros, 1.32)) continue;
        const segs = 3 + Math.floor(r()*3), segSeeds = Array.from({length: segs}, () => Math.floor(r()*1e9));
        ros.push({x, y, R, segs, segSeeds, off: r()*6.283, rot: (r() - .5)*.5, inner: Math.floor(r()*1e9)});
      }
      for (let tries = 0; tries < 30000 && spots.length < 420; tries++){
        const R = cm*(.12 + .38*Math.pow(r(), 1.8)), x = r()*S, y = r()*S;
        if (!far(x, y, R, ros, 1.05) || !far(x, y, R, spots, 1.6)) continue;
        spots.push({x, y, R, seed: Math.floor(r()*1e9), el: .7 + .6*r(), rot: r()*6.283});
      }
      return {ros, spots};
    })());
    const nR = Math.min(D.ros.length, Math.round(lerp(25, 120, t.densidad/100)));
    const nS = Math.min(D.spots.length, Math.round(lerp(60, 420, t.densidad/100)));
    const thick = lerp(.3, .62, t.grosor/100);
    for (let i = 0; i < nR; i++){
      const p = D.ros[i];
      pe_wrap(S, p.x, p.y, p.R*STR*1.8, (px, py) => {
        c.save(); c.translate(px, py); c.rotate(p.rot); c.scale(STR, 1);
        // the inside: just a warmer, slightly deeper shade of the ground, its edge soft and uneven
        const ri = rng(p.inner), hi = [1, 2, 3, 5].map(k => [(ri() - .5)*.3/k, ri()*6.283]);
        // a soft wash that fades to nothing before the ring, so it tints the ground instead of drawing a disc
        const k0 = .1 + .04*ri(), g = c.createRadialGradient((ri() - .5)*p.R*.2, (ri() - .5)*p.R*.2, 0, 0, 0, p.R*.95);
        g.addColorStop(0, `rgba(122,69,32,${k0.toFixed(3)})`); g.addColorStop(.6, `rgba(122,69,32,${(k0*.8).toFixed(3)})`); g.addColorStop(1, 'rgba(122,69,32,0)');
        pe_shape(c, 40, u => { const a = u*6.2832; let rr = p.R*.95; for (let k = 0; k < 4; k++) rr *= 1 + hi[k][0]*Math.sin((k + 1)*a + hi[k][1]); return [Math.cos(a)*rr, Math.sin(a)*rr]; });
        c.fillStyle = g; c.fill();
        // the ring: segments with real gaps between them; each a comma or a bean, fat at one end, brushy at the edge
        const r = rng(p.segSeeds[0]), gaps = Array.from({length: p.segs}, () => .22 + .32*r()), gapSum = gaps.reduce((a, b) => a + b, 0);
        const lens = Array.from({length: p.segs}, () => .6 + .8*r()), lenSum = lens.reduce((a, b) => a + b, 0), arc = 6.2832 - gapSum;
        let a0 = p.off;
        for (let k = 0; k < p.segs; k++){
          const rs = rng(p.segSeeds[k]), len = arc*lens[k]/lenSum, w0 = p.R*thick*(.8 + .45*rs()), Rm = p.R*(1 + .12*(rs() - .5));
          const comma = rs() < .5 ? 1 : -1, fat = .35 + .5*rs();                 // which end is fat, and how much
          const e1 = [rs()*6.283, rs()*6.283, rs()*6.283], ea = [.09, .05, .035];   // brushy edge: a few fast, small wobbles
          const wAt = u => w0*Math.pow(Math.sin(Math.PI*Math.min(1, Math.max(0, u))), .5)*(1 + fat*comma*(u - .5)*1.4);
          const edge = (u, side) => 1 + ea[0]*Math.sin(u*23 + e1[0] + side) + ea[1]*Math.sin(u*47 + e1[1] - side) + ea[2]*Math.sin(u*89 + e1[2]);
          const bend = (rs() - .5)*.25;                                             // a bean bows a little off the circle
          const N = 40;
          pe_shape(c, 2*N + 1, v => {
            const outer = v <= .5, u = outer ? v*2 : (1 - v)*2, aa = a0 + u*len, w = wAt(u);
            const mid = Rm*(1 + bend*Math.sin(Math.PI*u));
            const rr = outer ? mid + w*.55*edge(u, 0) : mid - w*.45*edge(u, 2.1);
            return [Math.cos(aa)*rr, Math.sin(aa)*rr];
          });
          c.fillStyle = pe_LEO_DARK[Math.floor(rs()*pe_LEO_DARK.length)]; c.fill();
          a0 += len + gaps[k];
        }
        c.restore();
      });
    }
    for (let i = 0; i < nS; i++){
      const q = D.spots[i];
      pe_wrap(S, q.x, q.y, q.R*3, (px, py) => {
        const r = rng(q.seed);
        c.save(); c.translate(px, py); c.scale(STR, 1); c.rotate(q.rot);
        const hs = [2, 3, 5, 7].map(k => [(r() - .5)*.5/k*2, r()*6.283]), R = q.R*(1 + thick*.4);
        pe_shape(c, 30, u => { const a = u*6.2832; let rr = R; for (let k = 0; k < 4; k++) rr *= 1 + hs[k][0]*Math.sin((k + 2)*a + hs[k][1]); return [Math.cos(a)*rr*q.el, Math.sin(a)*rr]; });
        c.fillStyle = pe_LEO_DARK[Math.floor(r()*pe_LEO_DARK.length)]; c.fill();
        c.restore();
      });
    }
  }
};
(function fillPresetPrints(){
  for (const p of PRESETS){ const T = p.cfg._tex; if (!T) continue; p.cfg.texture = {...TEX_DEF, ...patDefaults(T.k), ...T}; delete p.cfg._tex; }
})();

/* ================= panel layout: the legend printed on the face, as on the original =================
   Millimetres on the printed face, measured on a straight-on photo of the instrument: u from the face's left edge
   (632 mm), v down from its top edge (171.5 mm, to the hinge). blender/model_d.py puts every control on the same
   numbers, and the 3D view names the controls by them. Angles run clockwise from 12 o'clock. */
const PANEL_W = 632, PANEL_H = 171.5;
// the six WAVEFORM positions: triangle, shark tooth, sawtooth, square, wide and narrow pulse (mm, centred)
const WAVES = ['M-2.2 1.2L-1.1-1.2L0 1.2L1.1-1.2L2.2 1.2', 'M-2.2 1.2L-.5-1.2L0 1.2L1.7-1.2L2.2 1.2', 'M-2.2 1.2L0-1.2V1.2L2.2-1.2V1.2',
  'M-2.2 1.2V-1.2H0V1.2H2.2V-1.2', 'M-2.2 1.2V-1.2H-.6V1.2H2.2V-1.2', 'M-2.2 1.2V-1.2H-1.5V1.2H2.2V-1.2'];
const SWITCH_STEPS = [-82.5, -49.5, -16.5, 16.5, 49.5, 82.5];   // RANGE and WAVEFORM detents
function buildLayout(){
  const L = [], D = Math.PI/180;
  const pt = (x, y, r, deg) => [x + Math.sin(deg*D)*r, y - Math.cos(deg*D)*r];
  const line = (x1, y1, x2, y2, w = .3) => L.push({t:'line', x1, y1, x2, y2, w});
  const text = (x, y, str, f = 'lbl', o = {}) => L.push({t:'text', x, y, str, f, ...o});
  const lines = (x, y, strs, f = 'lbl', gap = 4.2) => strs.forEach((s, i) => text(x, y + (i - (strs.length - 1)/2)*gap, s, f));
  const tick = (x, y, deg, r0, r1, w = .3) => { const [a, b] = pt(x, y, r0, deg), [c, d] = pt(x, y, r1, deg); line(a, b, c, d, w); };
  // a knob's scale: ticks round the skirt, the labelled ones longer, labels further out
  const scale = (x, y, {ticks, labels = [], r0 = 12.6, rl = 17.7, f = 'num', long = []}) => {
    const lab = new Set(labels.map(l => l[1]).concat(long));
    ticks.forEach(a => tick(x, y, a, r0, r0 + (lab.has(a) ? 2.7 : 1.7), lab.has(a) ? .34 : .28));
    labels.forEach(([s, a, r]) => { const [tx, ty] = pt(x, y, r || rl, a); text(tx, ty, s, f); });
  };
  const steps = (a0, a1, n) => Array.from({length: n}, (_, i) => a0 + (a1 - a0)*i/(n - 1));
  const T30 = steps(-150, 150, 11);
  const ten = (x, y, o = {}) => scale(x, y, {ticks: T30, labels: [['0', -150], ['2', -90], ['4', -30], ['6', 30], ['8', 90], ['10', 150]], ...o});
  const time = (x, y) => {
    scale(x, y, {ticks: [...T30, 45, 105], labels: [['10', -120], ['200', -90], ['600', -30], ['1', 30], ['5', 60], ['10', 105]], long: [-150, 150]});
    const [a, b] = pt(x, y, 20.4, -146), [c, d] = pt(x, y, 20.4, 146);
    text(a, b, 'M-SEC.', 'num'); text(c, d, 'SEC.', 'num');
  };
  const sw = (x, y) => scale(x, y, {ticks: SWITCH_STEPS, r0: 13.2, labels: []});
  const range = (x, y) => { sw(x, y); ['LO', "32'", "16'", "8'", "4'", "2'"].forEach((s, i) => { const [tx, ty] = pt(x, y, 17.8, SWITCH_STEPS[i]); text(tx, ty, s, 'num'); }); };
  const wave = (x, y) => { sw(x, y); WAVES.forEach((d, i) => { const [tx, ty] = pt(x, y, 18, SWITCH_STEPS[i]); L.push({t:'path', x:tx, y:ty, d}); }); };
  const freq = (x, y) => scale(x, y, {ticks: steps(-140, 140, 15), r0: 15.6, rl: 20.6,
    labels: [['-7', -140], ['-5', -100], ['-3', -60], ['-1', -20], ['0', 0], ['1', 20], ['3', 60], ['5', 100], ['7', 140]]});

  // section dividers (broken where a switch sits on them) and the line over LOUDNESS CONTOUR
  [[87.2, 0, 38], [87.2, 67, PANEL_H], [226.8, 0, PANEL_H], [390, 0, 17.4], [390, 89, PANEL_H], [531, 0, PANEL_H], [608.8, 0, PANEL_H]]
    .forEach(([x, y0, y1]) => line(x, y0, x, y1, .42));
  line(390, 96.3, 531, 96.3, .42);
  // section names
  [['CONTROLLERS', 43.6, 76], ['OSCILLATOR  BANK', 157, 101.6], ['MIXER', 308.4, 30.4], ['MODIFIERS', 460.5, 56.8], ['OUTPUT', 569.9, 41.2]]
    .forEach(([s, x, w]) => text(x, 154.3, s, 'sec', {w}));

  // CONTROLLERS
  text(43.2, 31.7, 'TUNE');
  scale(43.2, 55.5, {ticks: T30, labels: [['-2', -120], ['-1', -60], ['0', 0], ['1', 60], ['2', 120]]});
  lines(87.2, 45.5, ['OSCILLATOR', 'MODULATION']); text(96, 65, 'ON', 'num');
  text(20.9, 80.8, 'GLIDE'); ten(20.7, 102.3);
  text(63, 80.8, 'MODULATION MIX');
  scale(62.5, 102.5, {ticks: T30, labels: [['2', -90], ['4', -30], ['6', 30], ['8', 90]], long: [-150, 150]});
  lines(53.3, 121.7, ['OSC. 3/', 'FILTER EG'], 'num', 3.6); lines(71.6, 121.7, ['NOISE/', 'LFO'], 'num', 3.6);
  [['OSC. 3', 9.6], ['FILTER EG', 28.6], ['NOISE', 51.6], ['LFO', 75.2]].forEach(([s, x]) => text(x, 142, s, 'num'));
  // OSCILLATOR BANK
  text(123.6, 8.4, 'RANGE'); lines(164.4, 10.6, ['OSCILLATOR - 1', 'FREQUENCY']); text(206.7, 8.4, 'WAVEFORM');
  [31.5, 78, 125].forEach(y => { range(123.6, y); wave(206.7, y); });
  text(164.6, 55.1, 'OSCILLATOR - 2'); freq(164.4, 78);
  text(164.6, 101.4, 'OSCILLATOR - 3'); freq(164.4, 125);
  lines(95.5, 107.3, ['OSC. 3', 'CONTROL'], 'sm', 3.6);
  // MIXER: oscillator volumes on the left, each tied by a line to its switch; external input and noise on the right
  text(248.4, 8.2, 'VOLUME');
  [34, 80, 126].forEach(y => { ten(248.4, y); line(268.4, y, 277.6, y, .36); });
  [34, 57, 80, 103, 126].forEach(y => text(297.6, y + 8.6, 'ON', 'num'));
  lines(331.2, 30.2, ['EXTERNAL', 'INPUT VOLUME']); ten(331.2, 57);
  text(331.2, 80.8, 'NOISE VOLUME'); ten(331.2, 103);
  [57, 103].forEach(y => line(301, y, 310.8, y, .36));
  text(361.3, 45.8, 'OVERLOAD', 'sm');
  text(361.3, 86.4, 'WHITE', 'sm'); text(361.3, 120.4, 'PINK', 'sm');
  // MODIFIERS: the filter (cutoff, emphasis, contour amount and its contour), then the loudness contour
  text(467.1, 3.6, 'FILTER', 'big'); text(425.7, 8.4, 'CUTOFF FREQUENCY'); text(467.1, 8.4, 'EMPHASIS'); lines(508.8, 6.1, ['AMOUNT', 'OF CONTOUR']);
  scale(425.7, 34, {ticks: T30, labels: [['-4', -120], ['-2', -60], ['0', 0], ['2', 60], ['4', 120]], long: [-150, 150]});
  ten(467.1, 34); ten(508.8, 34);
  [[55.4, 77], [104.8, 126]].forEach(([ly, y]) => {
    text(425.7, ly, 'ATTACK TIME'); text(467.1, ly, 'DECAY TIME'); text(508.8, ly, 'SUSTAIN LEVEL');
    time(425.7, y); time(467.1, y); ten(508.8, y);
  });
  text(467.1, 99.6, 'LOUDNESS CONTOUR', 'big', {w: 63});
  lines(390.5, 22.6, ['FILTER', 'MODULATION'], 'sm', 3.6); text(399, 42.2, 'ON', 'num');
  text(399, 47.4, 'ON', 'num'); text(377.4, 55.6, '1', 'sm');
  lines(391.5, 66.4, ['KEYBOARD', 'CONTROL'], 'sm', 3.6);
  text(377.4, 77.3, '2', 'sm'); text(399.2, 85.6, 'ON', 'num');
  // OUTPUT and the POWER strip
  text(550.1, 8.2, 'VOLUME'); ten(550.1, 34); text(586.6, 8.2, 'MAIN OUTPUT'); text(597, 42.8, 'ON', 'num');
  text(551, 71.6, 'A-440', 'sm'); text(561.8, 88.6, 'ON', 'num');
  text(550.3, 104.8, 'VOLUME'); ten(550.3, 126); text(587.5, 104.8, 'PHONES');
  text(620.5, 101.4, 'POWER', 'sm'); text(620.5, 108.2, 'ON', 'num');
  return {L};
}
const LAYOUT = buildLayout();
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
// the lettering: a bold, slightly extended grotesque for the labels and figures, a light geometric face for the
// section names, white on the black face (the legend colour tints it)
const LEGEND_TYPE = {
  lbl: {font: `700 3.15px "Archivo", ${FONT}`, ls: .22, sx: 1.1},
  sm:  {font: `700 2.75px "Archivo", ${FONT}`, ls: .2, sx: 1.1},
  num: {font: `700 2.5px "Archivo", ${FONT}`, ls: .08, sx: 1.06},
  big: {font: `700 4.4px "Archivo", ${FONT}`, ls: .5, sx: 1.12},
  sec: {font: `11.4px "Questrial", ${FONT}`, ls: .5, sx: 1}
};
const LEGEND_FONTS = ['700 20px "Archivo"', '20px "Questrial"'];
function drawLegendCanvas(cv = document.createElement('canvas'), Wc = 4096){
  cv.width = Wc; cv.height = Math.round(Wc*PANEL_H/PANEL_W);
  const c = cv.getContext('2d'), k = Wc/PANEL_W;
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, PANEL_W, PANEL_H);
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const o of LAYOUT.L){
    if (o.t === 'line'){ c.lineWidth = o.w; c.beginPath(); c.moveTo(o.x1, o.y1); c.lineTo(o.x2, o.y2); c.stroke(); }
    else if (o.t === 'path'){ c.save(); c.translate(o.x, o.y); c.lineWidth = .3; c.stroke(new Path2D(o.d)); c.restore(); }
    else {
      const ty = LEGEND_TYPE[o.f] || LEGEND_TYPE.lbl;
      c.save(); c.font = ty.font; if ('letterSpacing' in c) c.letterSpacing = ty.ls + 'px';
      // a name with a measured width on the original is set to that width; the rest keep the face's proportions
      const sx = o.w ? o.w / Math.max(1, c.measureText(o.str).width) : ty.sx;
      c.translate(o.x, o.y); c.scale(sx, 1); c.fillText(o.str, 0, 0);
      c.restore();
    }
  }
  return cv;
}

/* ================= UI state ================= */
const $ = s => document.querySelector(s);
const els = {
  viewport:$('#viewport'), loading:$('#loading'), viewTools:$('#viewTools'), hoverTag:$('#hoverTag'), angle:$('#angle'), angleOut:$('#angleOut'),
  zones:$('#zones'), swatches:$('#swatches'), customSw:$('#customSw'),
  textures:$('#textures'), texWrap:$('#texWrap'), finish:$('#finish'), texSliders:$('#texSliders'), inks:$('#texInks'), zoneTitle:$('#zoneTitle'),
  presets:$('#presets'), author:$('#buildAuthor'), country:$('#buildCountry'), origin:$('#buildOrigin'), xh:$('#buildX'), save:$('#saveBtn'),
  status:$('#status'), gallery:$('#gallery'), empty:$('#galleryEmpty')
};
const store = {
  get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const draft = store.get('model-d-3d-draft');
// every visit opens on the classic wooden Model D; only the name of the last draft and who you are come back
let cfg = clone(ORIGINAL);
let zone = 'all';
if (draft){
  els.author.value = String(draft.author || '').slice(0,40);
  els.origin.value = String(draft.origin || '').slice(0,40); els.xh.value = String(draft.x || '').slice(0,40);
}
/* Where each version comes from: a country from the list, whose flag goes on the card, and optionally the city, typed.
   The list is every ISO 3166 country (the tz database's iso3166.tab), named and sorted in the page's language by the
   browser. The first time it starts on the country of the device's time zone (zone.tab, plus the older names some
   browsers still report), or else the region of the browser's language: only a suggestion in the form, which can be
   changed or cleared, and nothing is published until the person saves. */
const COUNTRIES = 'ADAEAFAGAIALAMAOAQARASATAUAWAXAZBABBBDBEBFBGBHBIBJBLBMBNBOBQBRBSBTBVBWBYBZCACCCDCFCGCHCICKCLCMCNCOCRCUCVCWCXCYCZDEDJDKDMDODZECEEEGEHERESETFIFJFKFMFOFRGAGBGDGEGFGGGHGIGLGMGNGPGQGRGSGTGUGWGYHKHMHNHRHTHUIDIEILIMINIOIQIRISITJEJMJOJPKEKGKHKIKMKNKPKRKWKYKZLALBLCLILKLRLSLTLULVLYMAMCMDMEMFMGMHMKMLMMMNMOMPMQMRMSMTMUMVMWMXMYMZNANCNENFNGNINLNONPNRNUNZOMPAPEPFPGPHPKPLPMPNPRPSPTPWPYQARERORSRURWSASBSCSDSESGSHSISJSKSLSMSNSOSRSSSTSVSXSYSZTCTDTFTGTHTJTKTLTMTNTOTRTTTVTWTZUAUGUMUSUYUZVAVCVEVGVIVNVUWFWSYEYTZAZMZW'.match(/../g), COUNTRY_SET = new Set(COUNTRIES);
const TZ_COUNTRY = 'AD:Andorra|AE:Dubai|AF:Kabul|AG:Antigua|AI:Anguilla|AL:Tirane|AM:Yerevan|AO:Luanda|AQ:Casey,Davis,DumontDUrville,Mawson,McMurdo,Palmer,Rothera,Syowa,Troll,Vostok|AR:Buenos_Aires,Catamarca,ComodRivadavia,Cordoba,Jujuy,La_Rioja,Mendoza,Rio_Gallegos,Rosario,Salta,San_Juan,San_Luis,Tucuman,Ushuaia|AS:Pago_Pago,Samoa|AT:Vienna|AU:ACT,Adelaide,Brisbane,Broken_Hill,Canberra,Currie,Darwin,Eucla,Hobart,LHI,Lindeman,Lord_Howe,Macquarie,Melbourne,NSW,North,Perth,Queensland,South,Sydney,Tasmania,Victoria,Yancowinna|AW:Aruba|AX:Mariehamn|AZ:Baku|BA:Sarajevo|BB:Barbados|BD:Dacca,Dhaka|BE:Brussels|BF:Ouagadougou|BG:Sofia|BH:Bahrain|BI:Bujumbura|BJ:Porto-Novo|BL:St_Barthelemy|BM:Bermuda|BN:Brunei|BO:La_Paz|BQ:Kralendijk|BR:Acre,Araguaina,Bahia,Belem,Boa_Vista,Campo_Grande,Cuiaba,DeNoronha,East,Eirunepe,Fortaleza,Maceio,Manaus,Noronha,Porto_Acre,Porto_Velho,Recife,Rio_Branco,Santarem,Sao_Paulo|BS:Nassau|BT:Thimbu,Thimphu|BW:Gaborone|BY:Minsk|BZ:Belize|CA:Atikokan,Atlantic,Blanc-Sablon,Cambridge_Bay,Creston,Dawson,Dawson_Creek,Edmonton,Fort_Nelson,Glace_Bay,Goose_Bay,Halifax,Inuvik,Iqaluit,Moncton,Montreal,Newfoundland,Nipigon,Pangnirtung,Rainy_River,Rankin_Inlet,Regina,Resolute,Saskatchewan,St_Johns,Swift_Current,Thunder_Bay,Toronto,Vancouver,Whitehorse,Winnipeg,Yellowknife,Yukon|CC:Cocos|CD:Kinshasa,Lubumbashi|CF:Bangui|CG:Brazzaville|CH:Zurich|CI:Abidjan,Timbuktu|CK:Rarotonga|CL:Continental,Coyhaique,Easter,EasterIsland,Punta_Arenas,Santiago|CM:Douala|CN:Chongqing,Chungking,Harbin,Kashgar,Shanghai,Urumqi|CO:Bogota|CR:Costa_Rica|CU:Havana|CV:Cape_Verde|CW:Curacao|CX:Christmas|CY:Famagusta,Nicosia|CZ:Prague|DE:Berlin,Busingen,Jan_Mayen|DJ:Djibouti|DK:Copenhagen|DM:Dominica|DO:Santo_Domingo|DZ:Algiers|EC:Galapagos,Guayaquil|EE:Tallinn|EG:Cairo|EH:El_Aaiun|ER:Asmara|ES:Canary,Ceuta,Madrid|ET:Addis_Ababa|FI:Helsinki|FJ:Fiji|FK:Stanley|FM:Chuuk,Kosrae,Pohnpei|FO:Faeroe,Faroe|FR:Paris|GA:Libreville|GB:Belfast,London|GD:Grenada|GE:Tbilisi|GF:Cayenne|GG:Guernsey|GH:Accra|GI:Gibraltar|GL:Danmarkshavn,Godthab,Nuuk,Scoresbysund,Thule|GM:Banjul|GN:Conakry|GP:Guadeloupe|GQ:Malabo|GR:Athens|GS:South_Georgia|GT:Guatemala|GU:Guam|GW:Bissau|GY:Guyana|HK:Hong_Kong|HN:Tegucigalpa|HR:Zagreb|HT:Port-au-Prince|HU:Budapest|ID:Jakarta,Jayapura,Makassar,Pontianak,Ujung_Pandang|IE:Dublin|IL:Jerusalem,Tel_Aviv|IM:Isle_of_Man|IN:Calcutta,Kolkata|IO:Chagos|IQ:Baghdad|IR:Tehran|IS:Reykjavik|IT:Rome|JE:Jersey|JM:Jamaica|JO:Amman|JP:Tokyo|KE:Asmera,Nairobi|KG:Bishkek|KH:Phnom_Penh|KI:Enderbury,Kanton,Kiritimati,Tarawa|KM:Comoro|KN:St_Kitts|KP:Pyongyang|KR:Seoul|KW:Kuwait|KY:Cayman|KZ:Almaty,Aqtau,Aqtobe,Atyrau,Oral,Qostanay,Qyzylorda|LA:Vientiane|LB:Beirut|LC:St_Lucia|LI:Vaduz|LK:Colombo|LR:Monrovia|LS:Maseru|LT:Vilnius|LU:Luxembourg|LV:Riga|LY:Tripoli|MA:Casablanca|MC:Monaco|MD:Chisinau,Tiraspol|ME:Podgorica|MF:Marigot|MG:Antananarivo|MH:Kwajalein,Majuro|MK:Skopje|ML:Bamako|MM:Rangoon,Yangon|MN:Choibalsan,Hovd,Ulaanbaatar,Ulan_Bator|MO:Macao,Macau|MP:Saipan|MQ:Martinique|MR:Nouakchott|MS:Montserrat|MT:Malta|MU:Mauritius|MV:Maldives|MW:Blantyre|MX:Bahia_Banderas,BajaNorte,BajaSur,Cancun,Chihuahua,Ciudad_Juarez,Ensenada,General,Hermosillo,Matamoros,Mazatlan,Merida,Mexico_City,Monterrey,Ojinaga,Santa_Isabel,Tijuana|MY:Kuala_Lumpur,Kuching|MZ:Maputo|NA:Windhoek|NC:Noumea|NE:Niamey|NF:Norfolk|NG:Lagos|NI:Managua|NL:Amsterdam|NO:Oslo|NP:Kathmandu,Katmandu|NR:Nauru|NU:Niue|NZ:Auckland,Chatham,South_Pole|OM:Muscat|PA:Coral_Harbour,Panama|PE:Lima|PF:Gambier,Marquesas,Tahiti|PG:Bougainville,Port_Moresby,Truk,Yap|PH:Manila|PK:Karachi|PL:Warsaw|PM:Miquelon|PN:Pitcairn|PR:Puerto_Rico,Virgin|PS:Gaza,Hebron|PT:Azores,Lisbon,Madeira|PW:Palau|PY:Asuncion|QA:Qatar|RE:Reunion|RO:Bucharest|RS:Belgrade|RU:Anadyr,Astrakhan,Barnaul,Chita,Irkutsk,Kaliningrad,Kamchatka,Khandyga,Kirov,Krasnoyarsk,Magadan,Moscow,Novokuznetsk,Novosibirsk,Omsk,Sakhalin,Samara,Saratov,Srednekolymsk,Tomsk,Ulyanovsk,Ust-Nera,Vladivostok,Volgograd,Yakutsk,Yekaterinburg|RW:Kigali|SA:Riyadh|SB:Guadalcanal,Ponape|SC:Mahe|SD:Khartoum|SE:Stockholm|SG:Singapore|SH:St_Helena|SI:Ljubljana|SJ:Longyearbyen|SK:Bratislava|SL:Freetown|SM:San_Marino|SN:Dakar|SO:Mogadishu|SR:Paramaribo|SS:Juba|ST:Sao_Tome|SV:El_Salvador|SX:Lower_Princes|SY:Damascus|SZ:Mbabane|TC:Grand_Turk|TD:Ndjamena|TF:Kerguelen|TG:Lome|TH:Bangkok|TJ:Dushanbe|TK:Fakaofo|TL:Dili|TM:Ashgabat,Ashkhabad|TN:Tunis|TO:Tongatapu|TR:Istanbul|TT:Port_of_Spain|TV:Funafuti|TW:Taipei|TZ:Dar_es_Salaam|UA:Kiev,Kyiv,Simferopol,Uzhgorod,Zaporozhye|UG:Kampala|UM:Midway,Wake|US:Adak,Alaska,Aleutian,Anchorage,Arizona,Atka,Beulah,Boise,Center,Chicago,Denver,Detroit,East-Indiana,Fort_Wayne,Hawaii,Honolulu,Indiana-Starke,Indianapolis,Johnston,Juneau,Knox,Knox_IN,Los_Angeles,Louisville,Marengo,Menominee,Metlakatla,Michigan,Monticello,New_Salem,New_York,Nome,Petersburg,Phoenix,Shiprock,Sitka,Tell_City,Vevay,Vincennes,Winamac,Yakutat|UY:Montevideo|UZ:Samarkand,Tashkent|VA:Vatican|VC:St_Vincent|VE:Caracas|VG:Tortola|VI:St_Thomas|VN:Ho_Chi_Minh,Saigon|VU:Efate|WF:Wallis|WS:Apia|YE:Aden|YT:Mayotte|ZA:Johannesburg|ZM:Lusaka|ZW:Harare';
function guessCountry(){
  const map = {};
  for (const g of TZ_COUNTRY.split('|')){ const [cc, list] = g.split(':'); for (const c of list.split(',')) map[c] = cc; }
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const byZone = map[tz.split('/').pop()];
  if (byZone) return byZone;
  for (const l of navigator.languages || [navigator.language]){
    const m = /-([A-Za-z]{2})(?:-|$)/.exec(l || ''); if (m && COUNTRY_SET.has(m[1].toUpperCase())) return m[1].toUpperCase();
  }
  return '';
}
const flagOf = cc => String.fromCodePoint(...[...cc].map(c => 0x1F1A5 + c.charCodeAt(0)));   // 'A' → U+1F1E6, the regional letters
let regionNames = null, regionLocale = '';
function countryName(cc){
  if (!cc) return '';
  const loc = window.I18N.locale;
  if (regionLocale !== loc){ regionLocale = loc; try { regionNames = new Intl.DisplayNames([loc], {type: 'region'}); } catch { regionNames = null; } }
  try { return (regionNames && regionNames.of(cc)) || cc; } catch { return cc; }
}
const flagHTML = cc => `<i class="cflag" role="img" aria-label="${esc(countryName(cc))}" title="${esc(countryName(cc))}">${flagOf(cc)}</i>`;
function renderCountries(){
  const cur = els.country.value, coll = new Intl.Collator(window.I18N.locale);
  const list = COUNTRIES.map(cc => [cc, countryName(cc)]).sort((a, b) => coll.compare(a[1], b[1]));
  els.country.innerHTML = `<option value="">${esc(t('save.country'))}</option>` + list.map(([cc, n]) => `<option value="${cc}">${flagOf(cc)} ${esc(n)}</option>`).join('');
  els.country.value = cur; els.country.classList.toggle('empty', !els.country.value);
}
renderCountries();
els.country.value = draft && typeof draft.cc === 'string' ? (COUNTRY_SET.has(draft.cc) ? draft.cc : '') : guessCountry();
els.country.classList.toggle('empty', !els.country.value);
els.country.addEventListener('change', () => { els.country.classList.toggle('empty', !els.country.value); saveDraft(); });
window.addEventListener('langchange', renderCountries);
// names and places as typed, minus "zalgo": at most two combining marks on a letter, so accents, ñ, Thai or Devanagari
// signs stay, and marks stacked by the dozen to spill over the lines above and below don't
const tidy = s => String(s || '').normalize('NFC').replace(/(\p{M}{2})\p{M}+/gu, '$1');
/* flags: one glyph from the system means it can draw them (Mac, iPhone, Android); two letters (Windows) means it
   can't, and then the flags-only cut of Noto Color Emoji comes from Google Fonts, like the page's other fonts */
try {
  const g = document.createElement('canvas').getContext('2d'); g.font = '32px sans-serif';
  if (g.measureText('\u{1F1E6}\u{1F1F7}').width > 1.5 * g.measureText('\u{1F1E6}').width){
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap&text=' + encodeURIComponent(Array.from({length: 26}, (_, i) => String.fromCodePoint(0x1F1E6 + i)).join(''));
    document.head.appendChild(l); document.documentElement.classList.add('flag-font');
  }
} catch {}
// an X account typed any way (@user, x.com/user, twitter.com/user/…) becomes the bare handle; '' when empty, null when not valid
const X_RE = /^[A-Za-z0-9_]{1,15}$/;
function normX(s){
  const h = String(s || '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.|mobile\.)?(x|twitter)\.com\//i, '').replace(/^@+/, '').split(/[/?#]/)[0];
  return h === '' ? '' : X_RE.test(h) ? h : null;
}

/* the city: as the person types, places that match come up above the field (above, so a phone's keyboard doesn't cover
   them): first the ones already in the gallery for that country, then the country's cities from GeoNames (CC BY 4.0,
   geonames.org: over 30,000 people, and every capital, by population; in the page, #cityData, read the first time the
   field is used), so the same place is spelled the same way. Matching ignores accents and case ("cordo" finds
   Córdoba) and looks at the start of the name or of any word in it. A city that isn't listed can still be typed as is;
   only its spaces and, if it was typed all in lower or upper case, its capitals are tidied. Without a country, it searches
   every one, and picking a city also picks its country. */
const fold = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’'`´.\-]/g, ' ').replace(/\s+/g, ' ').trim();
let cityByCc = null;
// #cityData: {"AR": "Buenos Aires;Córdoba;…", "BR": "São Paulo;…"}, each country's cities by population. It lives in the
// page and not in a file next to it: in claude.ai a fetched ciudades.txt / ciudades.json never reached the field
// (site build) the cities are a file of their own, cached for good, instead of 180 KB inside every page: fetched a few
// seconds after the page loads, or the first time the field is used if that comes first
const CITIES_URL = '/assets/cities.a1d228bf.json';
let citiesReq = null;
function loadCities(){
  if (cityByCc || citiesReq) return;
  citiesReq = fetch(CITIES_URL).then(r => r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))).then(o => {
    cityByCc = new Map(o && typeof o === 'object' ? Object.entries(o).filter(([cc, v]) => cc.length === 2 && typeof v === 'string') : []);
    if (document.activeElement === els.origin) cityShow();   // someone is already typing: offer the cities now
  }, () => { citiesReq = null; });   // try again next time
}
addEventListener('load', () => setTimeout(loadCities, 4000), {once: true});
function citiesOf(cc){
  loadCities();
  if (!cityByCc) return [];
  let v = cityByCc.get(cc);
  if (typeof v === "string"){ v = v.split(";").map(n => ({n, f: fold(n), cc})); cityByCc.set(cc, v); }
  return v || [];
}
// the places people already saved, most used first (a city typed by hand once is offered to the next person from there)
function galleryCities(cc){
  const m = new Map();
  for (const d of docs){
    if (!d.origin || (cc && d.cc !== cc)) continue;
    const f = fold(d.origin), e = m.get(f);
    if (e) e.k++; else m.set(f, {n: d.origin, f, cc: d.cc, k: 1});
  }
  return [...m.values()].sort((a, b) => b.k - a.k);
}
const cityRank = (f, q) => f.startsWith(q) ? 0 : (' ' + f).includes(' ' + q) ? 1 : -1;
function citySuggest(q, cc){
  const out = [], seen = new Set(), wanted = 6;
  const take = c => { const key = c.f + "|" + (cc ? "" : c.cc); if (seen.has(key) || out.length >= wanted) return; seen.add(key); out.push(c); };
  const gal = galleryCities(cc);
  for (const rank of [0, 1]){
    for (const c of gal) if (cityRank(c.f, q) === rank) take(c);
    // within a country the list goes by population; across countries, each one's place in its own list stands in for it
    const hits = [];
    for (const k of cc ? [cc] : COUNTRIES) citiesOf(k).forEach((c, i) => { if (cityRank(c.f, q) === rank) hits.push([i, c]); });
    hits.sort((x, y) => x[0] - y[0]).forEach(h => take(h[1]));
  }
  return out;
}
// the spelling to keep: the listed (or already saved) one when it is the same name, else as typed, tidied
function cityCanon(v, cc){
  const s = tidy(v).replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const f = fold(s);
  const hit = galleryCities(cc).find(c => c.f === f) || (cc ? citiesOf(cc) : []).find(c => c.f === f);
  if (hit) return hit.n;
  return s === s.toLowerCase() || s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s\-'’(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : s;
}
const cityList = document.getElementById('cityList');
let cityOpts = [], cityAt = -1;
function cityClose(){ cityList.hidden = true; cityOpts = []; cityAt = -1; els.origin.setAttribute('aria-expanded', 'false'); els.origin.removeAttribute('aria-activedescendant'); }
function cityShow(){
  const q = fold(els.origin.value), cc = COUNTRY_SET.has(els.country.value) ? els.country.value : '';
  cityOpts = q ? citySuggest(q, cc) : [];
  // nothing to offer, or exactly what is already typed
  if (!cityOpts.length || (cityOpts.length === 1 && cityOpts[0].n === els.origin.value.trim())){ cityClose(); return; }
  cityAt = -1;
  cityList.innerHTML = cityOpts.map((c, i) => {
    const r = cityRank(c.f, q), at = r === 0 ? 0 : c.f.indexOf(' ' + q) + 1;
    // the matched letters in bold, mapped back onto the name with its accents (folding keeps one letter per letter)
    const plain = c.n.normalize('NFC'), mark = plain.length === c.f.length ? esc(plain.slice(0, at)) + '<b>' + esc(plain.slice(at, at + q.length)) + '</b>' + esc(plain.slice(at + q.length)) : esc(plain);
    return `<li role="option" id="city-${i}" data-i="${i}">${cc ? '' : flagOf(c.cc) + ' '}${mark}</li>`;
  }).join('');
  cityList.hidden = false; els.origin.setAttribute('aria-expanded', 'true');
}
function cityMark(i){
  cityAt = i;
  [...cityList.children].forEach((li, j) => li.classList.toggle('on', j === i));
  if (i >= 0) els.origin.setAttribute('aria-activedescendant', 'city-' + i); else els.origin.removeAttribute('aria-activedescendant');
}
function cityPick(i){
  const c = cityOpts[i]; if (!c) return;
  els.origin.value = c.n;
  if (!COUNTRY_SET.has(els.country.value) && c.cc){ els.country.value = c.cc; els.country.classList.remove('empty'); }
  cityClose(); saveDraft(); renderShotCap();
}
els.origin.addEventListener('focus', loadCities);
els.origin.addEventListener('input', cityShow);
els.origin.addEventListener('keydown', e => {
  if (cityList.hidden) return;
  const n = cityOpts.length;
  if (e.key === 'ArrowDown'){ e.preventDefault(); cityMark(cityAt + 1 >= n ? 0 : cityAt + 1); }
  else if (e.key === 'ArrowUp'){ e.preventDefault(); cityMark(cityAt <= 0 ? n - 1 : cityAt - 1); }
  else if (e.key === 'Enter' && cityAt >= 0){ e.preventDefault(); cityPick(cityAt); }
  else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); cityClose(); }
});
// pointerdown, so the pick lands before the field loses focus
cityList.addEventListener('pointerdown', e => { const li = e.target.closest('li'); if (!li) return; e.preventDefault(); cityPick(+li.dataset.i); });
cityList.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li) cityMark(+li.dataset.i); });
els.origin.addEventListener('blur', () => {
  cityClose();
  const cc = COUNTRY_SET.has(els.country.value) ? els.country.value : '', v = cityCanon(els.origin.value, cc);
  if (v !== els.origin.value){ els.origin.value = v; saveDraft(); renderShotCap(); }
});
els.country.addEventListener('change', cityClose);

// messages show briefly over the stage (and stay in the save popover while it is open)
let statusT = 0;
function setStatus(msg, kind = ''){
  const pop = document.getElementById('popStatus');
  if (pop){ pop.textContent = msg; pop.className = 'status' + (kind ? ' ' + kind : ''); }
  delete els.status.dataset.i18n;
  els.status.textContent = msg; els.status.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(statusT); statusT = setTimeout(() => els.status.classList.remove('show'), kind === 'err' ? 12000 : 5000);
}
// text that follows the language: the element keeps its key, so switching language later re-renders it
function setText(el, key){ el.dataset.i18n = key; el.textContent = t(key); }
function setHTML(el, key){ el.dataset.i18nHtml = key; el.innerHTML = t(key); }
// the language menu: the pill shows the current flag; the menu lists every language with its flag, in its own name
const I18N = window.I18N, langBtn = $('#langBtn'), langMenu = $('#langMenu');
langMenu.innerHTML = I18N.langs.map(l => `<button type="button" role="menuitemradio" data-lang="${l}" lang="${l}">${I18N.flag(l)}<span>${I18N.names[l]}</span></button>`).join('');
function syncLangPicker(){
  $('#langFlag').innerHTML = I18N.flag(I18N.lang); $('#langCode').textContent = I18N.lang.toUpperCase();
  langMenu.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === I18N.lang)));
}
function langOpen(open){
  langMenu.hidden = !open; langBtn.setAttribute('aria-expanded', String(open));
  if (open) (langMenu.querySelector('[aria-checked="true"]') || langMenu.firstElementChild).focus({preventScroll: true});
}
syncLangPicker();
langBtn.addEventListener('click', () => langOpen(langMenu.hidden));
langMenu.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; langOpen(false); langBtn.focus(); I18N.set(b.dataset.lang); });
langMenu.addEventListener('keydown', e => {
  const items = [...langMenu.querySelectorAll('[data-lang]')], i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); }
  else if (e.key === 'Home' || e.key === 'End'){ e.preventDefault(); items[e.key === 'Home' ? 0 : items.length - 1].focus(); }
  else if (e.key === 'Escape' || e.key === 'Tab'){ langOpen(false); if (e.key === 'Escape') langBtn.focus(); }
});
document.addEventListener('pointerdown', e => { if (!langMenu.hidden && !e.target.closest('#langBox')) langOpen(false); });
window.addEventListener('langchange', () => {
  syncLangPicker(); localizeData();
  renderZones(); renderEditor(); renderPresets(); renderGallery();
  if (viewer.open) renderViewer(false);
});
/* opening title: its timing lives in the inline script next to its markup (window.__intro); the camera flight
   starts when the card leaves (INTRO.at, or INTRO.onEnd when it is skipped early). */
const INTRO = window.__intro || {at: performance.now(), onEnd: null};
let draftT = 0;
function saveDraft(){ clearTimeout(draftT); draftT = setTimeout(() => store.set('model-d-3d-draft', {author: els.author.value, cc: els.country.value, origin: els.origin.value, x: els.xh.value}), 400); }

// zone accessors ("all" reads from the laterales and writes to every case part)
const targets = z => z === 'all' ? CASE_PARTS : [z];
const readKey = z => z === 'all' ? 'cheeks' : z;
const zoneInfo = z => z === 'all' ? ALL : ZONES.find(x => x.k === z);

// a small front view of the instrument, every part in its own colour. `hi` lights one part (or a list) and dims the
// rest; with `zoom`, a small part gets a close-up of its corner of the drawing instead of the whole instrument
const PIC_KNOBS = [[22,18],[30,18],[46,18],[54,18],[70,18],[78,18],[96,18],[22,31],[30,31],[46,31],[54,31],[70,31],[78,31],[96,31]];
const PIC_ZOOM = {knob:'14 10 42 28', cap:'14 10 42 28', pointer:'14 10 42 28', rockerA:'30 9 42 28', rockerB:'56 9 42 28',
  lamp:'84 22 30 20', wheels:'4 44 36 24', keysW:'26 42 54 36', keysB:'26 42 54 36', legend:'10 4 66 44'};
function synthPic(c, hi, zoom){
  const on = k => !hi || (Array.isArray(hi) ? hi.includes(k) : hi === k);
  const g = (k, s) => `<g opacity="${on(k) ? 1 : .18}">${s}</g>`;
  const wk = 78 / 21, keys = [...Array(21).keys()];
  const vb = zoom && typeof hi === 'string' && PIC_ZOOM[hi] || '0 0 120 80';
  return `<svg viewBox="${vb}" aria-hidden="true">`
    + g('body', `<rect x="9" y="44" width="102" height="30" fill="${c.body}"/><rect x="9" y="44" width="102" height="30" fill="rgba(0,0,0,.28)"/>`)
    + g('panelCase', `<rect x="11" y="6" width="98" height="36" rx="2" fill="${c.panelCase}"/>`)
    + g('panel', `<rect x="14" y="9" width="92" height="30" fill="${c.panel}"/>`)
    + g('legend', `<g fill="${c.legend}"><rect x="42" y="11" width=".5" height="26"/><rect x="66" y="11" width=".5" height="26"/><rect x="90" y="11" width=".5" height="26"/>`
        + PIC_KNOBS.map(([x,y]) => `<rect x="${x-2.6}" y="${y+4.2}" width="5.2" height=".7"/>`).join('')
        + `<rect x="17" y="35.5" width="14" height=".9"/><rect x="45" y="35.5" width="18" height=".9"/><rect x="69" y="35.5" width="16" height=".9"/></g>`)
    + g('knob', PIC_KNOBS.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c.knob}" stroke="rgba(255,255,255,.18)" stroke-width=".3"/>`).join(''))
    + g('cap', PIC_KNOBS.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${c.cap}"/>`).join(''))
    + g('pointer', PIC_KNOBS.map(([x,y]) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y-3}" stroke="${c.pointer}" stroke-width=".8" stroke-linecap="round"/>`).join(''))
    + g('rockerA', [[37,14],[37,27],[61,27]].map(([x,y]) => `<rect x="${x}" y="${y}" width="3.4" height="5.4" rx=".6" fill="${c.rockerA}"/>`).join(''))
    + g('rockerB', [[61,14],[85,14],[85,27]].map(([x,y]) => `<rect x="${x}" y="${y}" width="3.4" height="5.4" rx=".6" fill="${c.rockerB}"/>`).join(''))
    + g('lamp', `<circle cx="101" cy="35" r="1.6" fill="${c.lamp}"/>`)
    + g('nameboard', `<rect x="11" y="42" width="98" height="6" fill="${c.nameboard}"/><rect x="54" y="44" width="12" height="2" rx=".5" fill="rgba(0,0,0,.35)"/>`)
    + g('wheels', `<rect x="15" y="52" width="3.6" height="12" rx="1.6" fill="${c.wheels}"/><rect x="20.5" y="52" width="3.6" height="12" rx="1.6" fill="${c.wheels}"/>`)
    + g('keysW', `<rect x="28" y="50" width="78" height="17" fill="${c.keysW}"/>` + keys.map(i => `<line x1="${28 + wk*i}" y1="50" x2="${28 + wk*i}" y2="67" stroke="rgba(0,0,0,.28)" stroke-width=".35"/>`).join(''))
    + g('keysB', keys.filter(i => [0,1,3,4,5].includes(i % 7) && i < 20).map(i => `<rect x="${28 + wk*(i+1) - 1.1}" y="50" width="2.2" height="10" fill="${c.keysB}"/>`).join(''))
    + g('trim', `<rect x="10" y="4" width="100" height="4" rx="1" fill="${c.trim}"/>`)
    + g('rail', `<rect x="9" y="67" width="102" height="7" fill="${c.rail}"/>`)
    + g('cheeks', `<path d="M3 75 V45 L11 37 V75 Z M117 75 V45 L109 37 V75 Z" fill="${c.cheeks}"/>`)
    + `</svg>`;
}
// the part panel shows one group at a time (all / case / controls / keyboard); it opens on the group of the chosen part
const tabOf = k => k === 'all' ? 'all' : (ZONES.find(z => z.k === k) || {}).g || 'all';
function renderZones(){
  const tab = els.zones.dataset.tab || tabOf(zone);
  $('#zoneTabs').querySelectorAll('[data-zt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zt === tab)));
  const tile = z => `<button type="button" class="tile" data-k="${z.k}" aria-pressed="${z.k===zone}">${synthPic(cfg.colors, z.k==='all' ? CASE_PARTS : z.k, true)}<span>${esc(z.n)}</span></button>`;
  const list = tab === 'all' ? [ALL] : ZONES.filter(z => z.g === tab);
  // every tab keeps the size of the largest group (8 parts): empty cells fill the rest, so the panel never jumps
  els.zones.innerHTML = list.map(tile).join('') + '<span class="tile-gap" aria-hidden="true"></span>'.repeat(Math.max(0, 8 - list.length));
}
const caseColor = () => cfg.colors.cheeks;
function renderEditor(){
  updateBar();
  const z = zoneInfo(zone), rk = readKey(zone), cur = cfg.colors[rk];
  els.zoneTitle.textContent = z.n;
  const list = (zone === 'all' || CASE_PARTS.includes(zone)) ? [...SW_WOOD, ...SW_GEN] : SW_GEN;
  // a color a hair away from a swatch (the presets' blacks and whites) counts as that swatch, not as a custom one
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const gap = (a, b) => rgb(a).reduce((s, v, i) => s + Math.abs(v - rgb(b)[i]), 0);
  const near = list.reduce((best, c) => gap(c, cur) < gap(best, cur) ? c : best, list[0]);
  const hit = gap(near, cur) <= 12 ? near : null;
  els.swatches.innerHTML = list.map(c => `<button type="button" class="sw" data-c="${c}" style="background:${c}" aria-label="${esc(t('sw.color', {c}))}" aria-pressed="${c===hit}"></button>`).join('');
  paintCustom(cur, !hit);
  // material: one sphere per material, tinted with the case color and lit with the current texture
  els.textures.innerHTML = MATERIALS.map(m => `<button type="button" class="tex" data-m="${m.k}" aria-pressed="${cfg.material===m.k}"><canvas width="144" height="144"></canvas><span>${m.n}</span></button>`).join('');
  if (liveM) els.textures.querySelectorAll('[data-m]').forEach(paintSphere);
  $('#matOriginal').setAttribute('aria-pressed', String(cfg.material === 'madera'));
  // texture: one circle per pattern, drawn dark on light so the pattern itself is what reads ("ninguna" is the title's button)
  els.finish.innerHTML = PATTERNS.filter(p => p.k !== 'ninguna').map(p => `<button type="button" class="tex" data-pat="${p.k}" aria-pressed="${cfg.texture.k===p.k}"><canvas width="144" height="144"></canvas><span>${p.n}</span></button>`).join('');
  // only real inks to pick from; a print still starts on "auto" (contrasting with the case) until one is chosen
  els.inks.innerHTML = `<span>${esc(t('ink'))}</span>` + INKS.map(c =>
    `<button type="button" class="ink" data-ink="${c}" style="background:${c}" aria-label="${esc(t('ink.color', {c}))}"></button>`).join('');
  drawTextureUI();
}
// redraw everything that depends on the texture settings (cheap enough to run on every slider tick, once per frame)
// The material spheres and print circles of the Material and Textura panels take over a second to draw (several on
// a phone), so they do not hold up the start: the 3D loads first, then they are drawn one by one while the page is
// idle, or all at once if one of those panels opens before that
// liveM, liveP: the spheres (Material) and the prints (Textura) are all painted and follow every change from now on
let liveM = false, liveP = false;
function paintSphere(b){
  if (trialWaits(b.dataset.m)){ trialFieldsAsync(b.dataset.m).then(() => paintSphere(b)); return; }
  const cv = b.querySelector('canvas'); drawSphere(cv, b.dataset.m, caseColor()); cv.dataset.ok = '1';
}
// each circle shows its print at its own curated settings; the chosen one follows the sliders
function paintPrint(b){
  if (b.dataset.pat === 'suminagashi' && sumiWaits()){ sumiFieldAsync().then(() => paintPrint(b)); return; }
  const T = cfg.texture, ink = T.tinta === 'auto' ? '#151515' : T.tinta, k = b.dataset.pat, on = T.k === k;
  const t0 = on ? {...T, intensidad:100} : {...TEX_DEF, ...patDefaults(k), tinta:T.tinta};
  if (!on && b.dataset.drawn === t0.tinta) return;
  b.dataset.drawn = on ? '' : t0.tinta;
  drawPatternOrb(b.querySelector('canvas'), t0, '#e4e4e7', ink);
}
// opening a panel paints its own thumbnails right away (the other panel's keep trickling in), a few per frame so
// the page never freezes while they come in
function paintSoon(list, paint){
  const step = () => { const t0 = performance.now(); while (list.length && performance.now() - t0 < 30) paint(list.shift()); if (list.length) setTimeout(step, 0); };
  step();
}
function wakeOrbs(pop){
  if (!liveM && pop.contains(els.textures)){
    liveM = true;
    paintSoon([...els.textures.querySelectorAll('[data-m]')].filter(b => !b.querySelector('canvas').dataset.ok), paintSphere);
  }
  if (!liveP && pop.contains(els.finish)){ liveP = true; paintSoon([...els.finish.querySelectorAll('[data-pat]')], paintPrint); }
}
function trickleOrbs(){
  if (liveM && liveP) return;
  // one thumbnail costs 40-300 ms (several times that on a phone): never while the 3D is moving (the opening flight, an
  // orbit, a drag on the keys), so it can't eat its frames. Opening the panel still paints them all at once (wakeOrbs)
  const busy = () => view3d && view3d.busy && view3d.busy();
  if (busy()){ setTimeout(trickleOrbs, 600); return; }
  // the heavy fields go to their workers now; their thumbnails are painted once they are back
  els.textures.querySelectorAll('[data-m]').forEach(b => { if (TRIAL_MAPPED.has(b.dataset.m)) trialFieldsAsync(b.dataset.m); });
  sumiFieldAsync();
  const waits = b => b.dataset.m ? trialWaits(b.dataset.m) : b.dataset.pat === 'suminagashi' && sumiWaits();
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout: 4000}) : f => setTimeout(() => f({timeRemaining: () => 0}), 120);
  idle(d => {
    do {
      if (liveM && liveP) return;
      if (busy()) break;
      const left = [...els.textures.querySelectorAll('[data-m]')].filter(b => !b.querySelector('canvas').dataset.ok)
        .concat([...els.finish.querySelectorAll('[data-pat]:not([data-drawn])')]);
      const next = left.find(b => !waits(b));
      if (!next){
        if (left.length){ Promise.race(left.map(b => b.dataset.m ? trialFieldsAsync(b.dataset.m) : sumiFieldAsync())).then(trickleOrbs); return; }
        liveM = liveP = true; return;
      }
      if (next.dataset.m) paintSphere(next); else paintPrint(next);
    } while (d.timeRemaining() > 12);
    trickleOrbs();
  });
}
function drawTextureUI(){
  const T = cfg.texture, P = PAT_NEW[T.k];
  els.finish.querySelectorAll('[data-pat]').forEach(b => {
    b.setAttribute('aria-pressed', String(T.k === b.dataset.pat));
    if (liveP) paintPrint(b);
  });
  $('#texNone').setAttribute('aria-pressed', String(T.k === 'ninguna'));
  els.texSliders.classList.toggle('off', T.k === 'ninguna');
  els.texSliders.querySelectorAll('[data-tp]').forEach(inp => {
    const k = inp.dataset.tp;
    if (k === 'escala'){ const [lo, hi] = P ? P.escala : [4, 40]; inp.min = lo; inp.max = hi; }
    inp.value = T[k];
    inp.nextElementSibling.textContent = k === 'angulo' ? T[k] + '°' : k === 'escala' ? T[k] + ' cm' : T[k];
    barFill(inp);
  });
  $('#angleRow').hidden = !!P && P.angulo === false;
  els.inks.querySelectorAll('[data-ink]').forEach(b => b.setAttribute('aria-pressed', String(T.tinta === b.dataset.ink)));
  els.inks.hidden = isOwn(T.k);   // the ink only recolors the one-color prints; the others (stickers, graffiti, Delft…) keep theirs
  drawBarFinish();
}
// the prints' lettering fonts (graffiti, posters, stickers): asked for once the page has loaded and the browser is idle,
// so they don't compete with three.js and the model for the network during the opening, nor redraw the print mid-flight
if (document.fonts && document.fonts.load){
  const loadPrintFonts = () => Promise.all(['48px "Sedgwick Ave Display"', '48px "Permanent Marker"', '700 48px "Archivo"', '600 48px "Inter Tight"', 'italic 48px "Instrument Serif"'].map(f => document.fonts.load(f)))
    .then(() => { patCache.clear(); textureChanged(); }).catch(() => {});
  const whenIdle = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 4000}) : setTimeout(f, 1500);
  if (document.readyState === 'complete') whenIdle(loadPrintFonts); else addEventListener('load', () => whenIdle(loadPrintFonts), {once: true});
}
let texRaf = 0;
// draft: a quick tile while a slider that redraws the print (density, weight) is being dragged; the full one on release
function textureChanged(draft = false){
  cancelAnimationFrame(texRaf);
  texRaf = requestAnimationFrame(() => { drawTextureUI(); if (view3d) view3d.setTexture(cfg.texture, draft); });
  saveDraft();
}
// the panel shows four starting versions, one per look (wood, acrylic, a pattern, graffiti), and Sorprendeme as
// the fifth box of the row. The rest stay in PRESETS, whose order the translated names (preset.N) follow
const PRESET_SHOWN = [0, 1, 2, 3];
function renderPresets(){
  const sig = JSON.stringify(cfg);
  els.presets.innerHTML = PRESET_SHOWN.map(i => { const p = PRESETS[i];
    const on = JSON.stringify(sanitizeCfg(p.cfg)) === sig;
    return `<button type="button" class="tile" data-p="${i}" aria-pressed="${on}" aria-label="${esc(p.n)}">${synthPic(p.cfg.colors)}</button>`;
  }).join('');
}
// the part tiles are drawn in the instrument's colours; redraw them when a colour changes while they are on screen
function refreshDots(){ if (!els.zones.closest('.pop').hidden) renderZones(); }
function selectZone(k){ if (k !== 'all' && !ZONE_KEYS.includes(k)) return; zone = k; renderZones(); renderEditor(); }

let pendingZones = new Set(), applyRaf = 0;
function changed(zs){
  zs.forEach(z => pendingZones.add(z));
  cancelAnimationFrame(applyRaf);
  applyRaf = requestAnimationFrame(() => { const list = [...pendingZones]; pendingZones.clear(); if (view3d) view3d.apply(list); });
  saveDraft();
}
function setColor(c, rerender = true){
  updateBar();
  const ts = targets(zone); ts.forEach(t => cfg.colors[t] = c.toLowerCase());
  changed(ts); refreshDots();
  if (rerender){ renderEditor(); renderPresets(); }
  else { els.swatches.querySelectorAll('[aria-pressed="true"]').forEach(b => b.setAttribute('aria-pressed', 'false')); paintCustom(c.toLowerCase(), true); }
}
// the custom circle: a color wheel, or the color of one's own inside the wheel while it's the one on
function paintCustom(c, on){
  els.customSw.style.setProperty('--c', c);
  els.customSw.classList.toggle('on', on);
}
function loadCfg(c){ cfg = sanitizeCfg(c); renderZones(); renderEditor(); renderPresets(); changed(ZONE_KEYS); textureChanged(); }

els.zones.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) selectZone(b.dataset.k); });
$('#zoneTabs').addEventListener('click', e => { const b = e.target.closest('[data-zt]'); if (b){ els.zones.dataset.tab = b.dataset.zt; renderZones(); } });
els.swatches.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setColor(b.dataset.c); });
/* the custom color, printed like the instrument's panel: tapping the wheel swaps the palette for the plate, which starts
   at the part's current color; a drag paints the instrument as it goes and settles the rest (material spheres, versions)
   when let go. The color is kept as hue, saturation and brightness, so the hue survives a trip through black or white. */
const plate = {pop:$('.pop-color'), el:$('#plate'), field:$('#plateField'), hue:$('#plateHue'), hex:$('#plateHex'), h:30, s:.7, v:.5};
function hsvHex(h, s, v){
  const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return '#' + [f(5), f(3), f(1)].map(x => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('');
}
function hexHsv(c){
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? null : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return {h:h === null ? null : h * 60, s:max ? d / max : 0, v:max};
}
function drawPlate(){
  const {h, s, v} = plate, c = hsvHex(h, s, v);
  plate.el.style.setProperty('--c', c);
  plate.field.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${hsvHex(h, 1, 1)})`;
  Object.assign(plate.field.firstChild.style, {left:s * 100 + '%', top:(1 - v) * 100 + '%'});
  plate.field.setAttribute('aria-valuetext', `${Math.round(s * 10)} · ${Math.round(v * 10)}`);
  plate.hue.firstChild.style.left = h / 3.6 + '%';
  plate.hue.firstChild.style.background = hsvHex(h, 1, 1);
  plate.hue.setAttribute('aria-valuenow', String(Math.round(h)));
  if (document.activeElement !== plate.hex){ plate.hex.value = c.toUpperCase(); plate.hex.classList.remove('bad'); }
}
function showPlate(on){
  plate.pop.classList.toggle('picking', on);
  if (!on) return;
  const c = cfg.colors[readKey(zone)];
  if (HEX.test(c || '')){ const p = hexHsv(c); plate.s = p.s; plate.v = p.v; if (p.h !== null) plate.h = p.h; }
  drawPlate();
}
function pickPlate(p){ Object.assign(plate, p); drawPlate(); setColor(hsvHex(plate.h, plate.s, plate.v), false); }
const settlePlate = () => { renderEditor(); renderPresets(); };
function plateDrag(el, cb){
  const at = e => { const r = el.getBoundingClientRect(), k = x => Math.min(1, Math.max(0, x)); cb(k((e.clientX - r.left) / r.width), k((e.clientY - r.top) / r.height)); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); at(e); });
  el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId)) at(e); });
  el.addEventListener('lostpointercapture', settlePlate);
}
plateDrag(plate.field, (x, y) => pickPlate({s:x, v:1 - y}));
plateDrag(plate.hue, x => pickPlate({h:x * 360}));
// arrows nudge the field (left/right saturation, up/down brightness) and the hue; shift takes bigger steps
function plateKeys(el, fn){
  el.addEventListener('keydown', e => {
    const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1]}[e.key]; if (!d) return;
    e.preventDefault(); fn(d[0] * (e.shiftKey ? 5 : 1), d[1] * (e.shiftKey ? 5 : 1));
  });
  el.addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) settlePlate(); });
}
const unit = x => Math.min(1, Math.max(0, x));
plateKeys(plate.field, (dx, dy) => pickPlate({s:unit(plate.s + dx * .02), v:unit(plate.v + dy * .02)}));
plateKeys(plate.hue, (dx, dy) => pickPlate({h:(plate.h + (dx || dy) * 3 + 360) % 360}));
// a code typed in (with or without #, 3 or 6 digits) paints as soon as it is complete
const typedHex = t => { t = t.trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(t)) t = t.replace(/./g, '$&$&'); return /^[0-9a-f]{6}$/i.test(t) ? '#' + t.toLowerCase() : null; };
plate.hex.addEventListener('input', () => { const c = typedHex(plate.hex.value); plate.hex.classList.toggle('bad', !c && plate.hex.value.replace('#', '').length >= 6); if (!c) return; const p = hexHsv(c); pickPlate({s:p.s, v:p.v, ...(p.h === null ? {} : {h:p.h})}); });
plate.hex.addEventListener('keydown', e => { if (e.key === 'Enter') plate.hex.blur(); });
plate.hex.addEventListener('blur', () => { settlePlate(); drawPlate(); });
els.customSw.addEventListener('click', () => showPlate(true));
$('#paletteBtn').addEventListener('click', () => { showPlate(false); els.customSw.focus({preventScroll:true}); });
els.textures.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; cfg.material = b.dataset.m; changed(ZONE_KEYS); renderEditor(); renderPresets(); });
// picking a print starts it at its own curated settings
els.finish.addEventListener('click', e => { const b = e.target.closest('[data-pat]'); if (!b) return; cfg.texture = {...cfg.texture, ...patDefaults(b.dataset.pat)}; textureChanged(); renderPresets(); });
$('#texNone').addEventListener('click', () => { cfg.texture.k = 'ninguna'; textureChanged(); renderPresets(); });
$('#matOriginal').addEventListener('click', () => { cfg.material = 'madera'; changed(ZONE_KEYS); renderEditor(); renderPresets(); });
// the bar's fill follows the value: set here on the spot while dragging, and again whenever the panel is redrawn
function barFill(inp){ inp.parentNode.style.setProperty('--f', Math.min(1, Math.max(0, (inp.value - inp.min)/((inp.max - inp.min) || 1)))); }
els.texSliders.addEventListener('input', e => { const k = e.target.dataset.tp; if (!k) return; barFill(e.target); cfg.texture[k] = +e.target.value; textureChanged(k === 'densidad' || k === 'grosor'); });
els.texSliders.addEventListener('change', () => { textureChanged(); renderPresets(); });
els.inks.addEventListener('click', e => { const b = e.target.closest('[data-ink]'); if (!b) return; cfg.texture.tinta = b.dataset.ink; textureChanged(); renderPresets(); });
els.presets.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) loadCfg(PRESETS[+b.dataset.p].cfg); });
$('#resetBtn').addEventListener('click', () => loadCfg(ORIGINAL));
$('#randomBtn').addEventListener('click', () => {
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const c = {};
  const material = pick(MATERIALS.map(m => m.k));
  // a print about half the time, somewhere inside its own curated ranges
  const pk = pick(PATTERNS.slice(1).map(p => p.k)), P = PAT_NEW[pk];
  const texture = Math.random() < .5 || !P ? {k:'ninguna'} : {...patDefaults(pk), escala:Math.round(lerp(P.escala[0], P.escala[1], .2 + .6*Math.random())),
    densidad:Math.round(25 + Math.random()*60), grosor:Math.round(20 + Math.random()*60), angulo:P.angulo === false ? 0 : pick([0,0,0,45,90])};
  const caseCol = pick(material === 'madera' ? SW_WOOD : [...SW_WOOD, ...SW_GEN]);
  for (const k of CASE_PARTS) c[k] = caseCol;
  if (Math.random() < .35) c.rail = pick(SW_GEN);
  c.panel = pick(SW_GEN);
  c.keysW = pick(['#f1ece0','#f1ece0','#e9e7e1','#f3efe4','#151515']); c.keysB = lum(c.keysW) > .5 ? pick(['#121212','#121212','#3a3d41','#c2221f']) : '#f1ece0';
  c.legend = lum(c.panel) > .5 ? '#151515' : '#f2efe6';
  c.knob = pick(SW_GEN); c.cap = pick(SW_GEN);
  c.pointer = lum(c.cap) > .5 ? '#151515' : '#f2efe6';
  c.rockerA = pick(SW_GEN); c.rockerB = pick(SW_GEN);
  c.wheels = pick(SW_GEN);
  c.lamp = pick(['#ff5a1f','#ffd36b','#5ec8ff','#7dff8a','#ff4d9a']);
  loadCfg({colors:c, material, texture});
});
els.author.addEventListener('input', saveDraft);
els.origin.addEventListener('input', saveDraft);
els.xh.addEventListener('input', () => { saveDraft(); $('#xField').classList.remove('bad'); });
// pasting a profile link leaves just the handle
els.xh.addEventListener('blur', () => { const h = normX(els.xh.value); if (h !== null) els.xh.value = h; else $('#xField').classList.add('bad'); });
els.angle.addEventListener('input', () => { els.angleOut.textContent = els.angle.value + '°'; if (view3d) view3d.setAngle(+els.angle.value); });
// the panel angle as a protractor: drag the dot along the arc, or use the arrow keys. The hidden range input keeps
// the value, so everything else reads it as before
const tilt = $('#tilt'), tiltPic = $('#tiltPic');
const TILT = {cx:70, cy:100, R:86, min:0, max:80, home:64, ticks:[0, 20, 40, 64, 80]};
function drawTilt(){
  const a = +els.angle.value, {cx, cy, R} = TILT, rad = d => d*Math.PI/180;
  const p = (d, r = R) => [cx + r*Math.cos(rad(d)), cy - r*Math.sin(rad(d))];
  const [x1, y1] = p(TILT.min), [x2, y2] = p(TILT.max), [xa, ya] = p(a);
  const ticks = TILT.ticks.map(d => { const [xo, yo] = p(d), [xi, yi] = p(d, R - (d === TILT.home ? 12 : 8));
    return `<line x1="${xi}" y1="${yi}" x2="${xo}" y2="${yo}" stroke-width="${d === TILT.home ? 2.4 : 1.2}" opacity="${d === TILT.home ? .9 : .45}"/>`; }).join('');
  tiltPic.innerHTML = `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${x1} ${y1} A${R} ${R} 0 0 0 ${x2} ${y2}" stroke-width="5" opacity=".14"/>
    <path d="M${x1} ${y1} A${R} ${R} 0 0 0 ${xa} ${ya}" stroke-width="5"/>${ticks}
    <path d="M8 118 H150 L158 110 V102 H8 Z" fill="currentColor" fill-opacity=".14" stroke-width="1.6"/>
    <path d="M14 102 H${cx - 2}" stroke-width="1.6" opacity=".7"/>
    <rect x="${cx}" y="${cy - 9}" width="${R - 16}" height="9" rx="2.5" fill="currentColor" stroke-width="1.6" transform="rotate(${-a} ${cx} ${cy})"/></g>
    <circle cx="${xa}" cy="${ya}" r="9" fill="currentColor"/><circle cx="${xa}" cy="${ya}" r="3.5" fill="var(--bg)"/>`;
  tilt.setAttribute('aria-valuenow', a); tilt.setAttribute('aria-valuetext', a + '°');
}
function setTilt(v){
  v = Math.max(TILT.min, Math.min(TILT.max, Math.round(v)));
  if (v === +els.angle.value) return;
  els.angle.value = v; els.angle.dispatchEvent(new Event('input'));
}
// the pointer's direction from the hinge is the angle; behind or below the hinge it sticks to the nearest end
function tiltFrom(e){
  const r = tiltPic.getBoundingClientRect(), x = (e.clientX - r.left)*220/r.width, y = (e.clientY - r.top)*124/r.height;
  let d = Math.atan2(TILT.cy - y, x - TILT.cx)*180/Math.PI;
  if (d < -90) d += 360;
  setTilt(d);
}
let tiltDrag = null;
tilt.addEventListener('pointerdown', e => { tiltDrag = e.pointerId; try { tilt.setPointerCapture(e.pointerId); } catch (err) {} tiltFrom(e); e.preventDefault(); });
tilt.addEventListener('pointermove', e => { if (tiltDrag === e.pointerId) tiltFrom(e); });
for (const ev of ['pointerup', 'pointercancel']) tilt.addEventListener(ev, e => { if (tiltDrag === e.pointerId) tiltDrag = null; });
tilt.addEventListener('keydown', e => {
  const a = +els.angle.value, step = {ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1, PageUp:5, PageDown:-5}[e.key];
  if (step) setTilt(a + step); else if (e.key === 'Home') setTilt(TILT.min); else if (e.key === 'End') setTilt(TILT.max); else return;
  e.preventDefault(); e.stopPropagation();
});
els.angle.addEventListener('input', drawTilt);
drawTilt();

/* ================= dock: the pill bar and the panels it opens ================= */
const dock = $('#viewTools');
const bar = {pic:$('#barPartPic'), name:$('#barPartName'), color:$('#barColor'), mat:$('#barMat'), matBtn:$('#barMatBtn'), finBtn:$('#barFinBtn'), fin:$('#barFinish')};
function openPop(name){
  $('.pop-color').classList.remove('picking');   // the Color panel always opens on its palette
  if (name === 'part'){ els.zones.dataset.tab = tabOf(zone); renderZones(); }
  const pop = name && dock.querySelector(`.pop[data-pop="${name}"]`);
  if (pop) wakeOrbs(pop);
  dock.querySelectorAll('.pop').forEach(p => { p.hidden = p.dataset.pop !== name; });
  dock.querySelectorAll('[data-open]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.open === name)));
}
dock.addEventListener('click', e => {
  const b = e.target.closest('[data-open]'); if (!b || b.disabled) return;
  openPop(b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.open);
});
// a tap anywhere outside the open card closes it; the bar's own buttons toggle their cards themselves.
// On the 3D view only a tap closes it (a drag to orbit keeps it open), and it closes on release so the tap still picks a part.
let outsideTap = null;
document.addEventListener('pointerdown', e => {
  outsideTap = null;
  if (e.target.closest('.pop, [data-open], .save-pop, .viewer')) return;
  if (e.target.closest('#viewport canvas')){ outsideTap = {id:e.pointerId, x:e.clientX, y:e.clientY}; return; }
  openPop(null);
}, true);
document.addEventListener('pointerup', e => {
  const t = outsideTap; outsideTap = null;
  if (t && t.id === e.pointerId && Math.hypot(e.clientX - t.x, e.clientY - t.y) <= 6) openPop(null);
}, true);
document.addEventListener('pointercancel', () => { outsideTap = null; }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') openPop(null); });
els.zones.addEventListener('click', e => { if (e.target.closest('[data-k]')) openPop(null); });
// the three circles mirror the selected part: its color, its material and its finish
let barRaf = 0;
// the bar shows what each choice is, not the paint: the material in its own natural color and the print as in its
// panel (dark on light), so a color change only tints the Color circle
const MAT_OWN = {madera:'#ad6a33', oro:'#d4a640', panoro:'#d4a640', cromo:'#c4c5c3', acero:'#c4c5c3', acrilico:'#d9e6ea',
  carbonizada:'#2a2420', pasto:'#4f8a2b', pelo:'#c9b9a6', terciopelo:'#5c1a24', dicroico:'#7aa6c9', porcelana:'#f1ece0',
  hormigon:'#a39e96', cobre:'#b8683a', plastico:'#c4c5c3', holografico:'#c4c5c3', iridiscente:'#c4c5c3', goma:'#2b2d31', oxido:'#8a4a2a'};
function drawBarFinish(){
  const T = cfg.texture;
  drawPatternOrb(bar.fin, {...T, intensidad:100}, '#e4e4e7', T.tinta === 'auto' ? '#151515' : T.tinta);
}
function updateBar(){
  cancelAnimationFrame(barRaf);
  barRaf = requestAnimationFrame(() => {
    const z = zoneInfo(zone), col = cfg.colors[readKey(zone)];
    bar.pic.innerHTML = synthPic(cfg.colors, zone === 'all' ? CASE_PARTS : zone, true); bar.color.style.background = col; bar.name.textContent = z.n;
    drawSphere(bar.mat, cfg.material, MAT_OWN[cfg.material] || '#c4c5c3');
    drawBarFinish();
    fitBar();
  });
}
// the bar never runs off a narrow screen. When it is wider than the room (Russian, French or German on a phone, or any
// language on a very small one) it first tightens (.tight) and, only if that is still not enough, shrinks as a whole;
// zoom, unlike a transform, also narrows the dock, so the panels above keep the bar's width
const dockBar = $('.bar');
function fitBar(){
  dockBar.classList.remove('tight'); dockBar.style.zoom = '';
  const room = document.documentElement.clientWidth - 24;
  if (dockBar.offsetWidth <= room) return;
  dockBar.classList.add('tight');
  const w = dockBar.offsetWidth;
  if (w > room) dockBar.style.zoom = Math.floor(room / w * 1000) / 1000;
}
addEventListener('resize', fitBar); addEventListener('langchange', fitBar);
if (document.fonts) document.fonts.ready.then(fitBar);

renderZones(); renderEditor(); renderPresets();

/* ================= two screens, one horizontal scroll ================= */
const track = $('#track'), tabs = [...document.querySelectorAll('[data-go]')];
function goTo(id){
  const el = document.getElementById(id); if (!el) return;
  moved(); home = id;
  track.scrollTo({left: el.offsetLeft, behavior: reduced ? 'auto' : 'smooth'});
}
tabs.forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.go); }));
function syncTabs(){
  const cur = track.scrollLeft >= $('#taller').offsetWidth * .5 ? 'coleccion' : 'taller';
  tabs.forEach(a => a.setAttribute('aria-current', String(a.dataset.go === cur)));
  document.documentElement.classList.toggle('on-gallery', cur === 'coleccion');   // the top buttons go light with the gallery
}
track.addEventListener('scroll', syncTabs, {passive: true});
// a vertical mouse wheel moves the track sideways, except over the 3D view (zoom) or a column that can still scroll
track.addEventListener('wheel', e => {
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  if (e.target.closest('.viewport') || e.target.closest('.dock')) return;
  for (let n = e.target; n && n !== track; n = n.parentElement){
    const oy = getComputedStyle(n).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1){
      if (e.deltaY > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return;
    }
  }
  if (track.scrollWidth <= track.clientWidth) return;
  e.preventDefault();
  track.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : 1);
}, {passive: false});
/* the page always opens on «Creá tu versión», in the scene of the hour; only a #coleccion link opens on the gallery.
   From then on the track moves only when the visitor moves it (wheel, touch, keys, the tabs). A scroll nobody asked
   for (the browser or the host page restoring an old position, or a re-snap while the gallery fills in) is put back
   on the screen the visitor was on. */
// a shared link names one version (?v=<id>, or #v=<id>): the page opens on the gallery, with that version large
const LINK_V = (() => { let v = ''; try { v = new URLSearchParams(location.search).get('v') || new URLSearchParams(location.hash.slice(1)).get('v') || ''; } catch {}
  return /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : ''; })();
let home = location.hash === '#coleccion' || LINK_V ? 'coleccion' : 'taller', movedAt = -1e9, touching = false;
function moved(){ movedAt = performance.now(); }
addEventListener('wheel', moved, {passive: true, capture: true});
addEventListener('keydown', e => { if (/^(Tab|Arrow|Page|Home|End| )/.test(e.key)) moved(); }, {capture: true});
addEventListener('touchstart', () => { touching = true; moved(); }, {passive: true, capture: true});
['touchend', 'touchcancel'].forEach(ev => addEventListener(ev, () => { touching = false; moved(); }, {passive: true, capture: true}));
function holdTrack(){
  if (touching || performance.now() - movedAt < 800){
    moved();   // a gesture or its glide: whatever screen it settles on becomes home
    home = track.scrollLeft >= $('#taller').offsetWidth * .5 ? 'coleccion' : 'taller';
    return;
  }
  const want = $('#' + home).offsetLeft;
  if (Math.abs(track.scrollLeft - want) > 1){ track.scrollLeft = want; syncTabs(); }
}
track.addEventListener('scroll', holdTrack, {passive: true});
requestAnimationFrame(holdTrack);
/* ================= saving: the picture, then who made it ================= */
// The gallery keeps two pictures per version: a light thumbnail on the card (inside the version's own document,
// so the grid loads in one go) and a large one in shots/<same id>, fetched only when someone opens the version.
const SHOT = {w:1600, h:1000}, THUMB = {w:576, h:360};
// every gallery picture uses the same 3/4 view, so the cards read as one collection
const SHOT_VIEW = 'tres';
let previewT = 0;
const savePop = $('#savePop'), shotPreview = $('#shotPreview');
function shotCanvas(w, h){ return view3d.compose(w, h, {view: SHOT_VIEW}); }
function renderShotPreview(){
  cancelAnimationFrame(previewT);
  previewT = requestAnimationFrame(() => {
    if (!view3d){ shotPreview.textContent = t('shot.loading'); return; }
    try { shotPreview.replaceChildren(shotCanvas(800, 500)); }
    catch { shotPreview.textContent = t('shot.fail'); }
  });
}
// a JPEG data URL that fits a database document: step the quality down until it is under the limit
function jpeg(cv, maxChars, qs = [.86, .78, .7, .6, .5]){
  for (const q of qs){ const u = cv.toDataURL('image/jpeg', q); if (u.length <= maxChars) return u; }
  return null;
}
function scaled(cv, w, h){ const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, w, h); return o; }
function showSaveForm(){ $('#saveForm').hidden = false; $('#saveDone').hidden = true; }
// the caption under the picture, as the gallery card will draw it (name and X account, then the flag and the city or,
// without one, the country), redrawn while the fields are filled in
function renderShotCap(){
  const a = tidy(els.author.value).trim(), x = normX(els.xh.value), cc = COUNTRY_SET.has(els.country.value) ? els.country.value : '';
  const place = tidy(els.origin.value).trim() || countryName(cc);
  $('#shotCap').innerHTML = `<p class="card-title"><span class="nm"><bdi>${esc(a || t('anon'))}</bdi></span>${x ? `<span class="xlink">@${esc(x)}</span>` : ''}</p>` +
    (place ? `<p class="card-meta">${cc ? flagHTML(cc) : ''}<span><bdi>${esc(place)}</bdi></span></p>` : '');
}
['input', 'change'].forEach(ev => [els.author, els.xh, els.country, els.origin].forEach(el => el.addEventListener(ev, renderShotCap)));

savePop.addEventListener('toggle', e => {
  if (e.newState !== 'open'){ clearFresh(); return; }
  openPop(null); showSaveForm(); renderShotPreview(); renderShotCap();
  const ps = $('#popStatus'); ps.textContent = ''; ps.className = 'status';
  savePop.scrollTop = 0;
  // on a phone the keyboard would cover the picture, so only point at the first empty field there
  const empty = !els.author.value.trim() ? els.author : null;
  if (empty && !matchMedia('(pointer: coarse)').matches) empty.focus({preventScroll: true});
});

/* switch sounds: the snap of a rocker, and for POWER a soft, rounded thump with a faint transformer hum. A small
   Web Audio context of its own, opened on the first touch or key (browsers keep audio locked until then, and the tap
   that skips the title counts). Like the keys, they belong to the instrument, so muting the music leaves them on. */
const SwitchSound = (() => {
  let ctx = null, noise = null, out = null;
  // created on demand rather than only inside a touch: this script can start after the tap that skips the title, and
  // once the page has been touched browsers let a new audio context play
  const open = (gesture = false) => {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (!gesture && navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
    try {
      ctx = new AC();
      noise = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
      out = ctx.createDynamicsCompressor();   // keeps the thump loud without clipping
      out.threshold.value = -14; out.ratio.value = 4; out.attack.value = .002; out.release.value = .12;
      out.connect(ctx.destination);
    } catch { ctx = null; return false; }
    return true;
  };
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => open(true), {capture: true}));
  const ready = () => {
    if (!open()) return false;
    if (ctx.state !== 'running') ctx.resume();
    return true;
  };
  const env = (g, t, peak, attack, dur) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  function burst(t, dur, type, freq, q, peak){   // filtered noise
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, peak, .001, dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .02);
  }
  function sweep(t, type, f0, f1, glide, peak, dur, lp = 0, attack = .003){   // a tone whose pitch drops, optionally darkened
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + glide); env(g, t, peak, attack, dur);
    if (lp){ const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(out); o.start(t); o.stop(t + dur + .05);
  }
  function snap(t){   // the rocker leaving one detent and landing in the other: a bright tick and a small body knock
    burst(t, .014, 'highpass', 2200, .7, .9);
    sweep(t, 'triangle', 1100, 420, .03, .32, .05);
    burst(t + .03, .02, 'bandpass', 1600, 1, .45);
  }
  return {
    click(){ if (ready()) snap(ctx.currentTime + .02); },
    powerOn(){
      if (!ready()) return;
      const t = ctx.currentTime + .02;
      snap(t);
      // the supply kicking in: a soft, rounded thump (eased in, so it never punches) and a faint breath of current;
      // its body sits in the mids too, so laptop and phone speakers, which drop the lows, still carry it
      sweep(t + .05, 'triangle', 220, 55, .26, .36, .55, 1100, .02);
      sweep(t + .05, 'sine', 90, 42, .28, .3, .6, 0, .03);
      sweep(t + .05, 'sine', 440, 190, .3, .14, .4, 0, .02);
      burst(t + .06, .12, 'lowpass', 1200, .5, .07);
      // then a warm mains hum that fades in and settles, with enough overtones to be heard on small speakers
      sweep(t + .1, 'sawtooth', 100, 100, .01, .045, 1.4, 750, .3);
      sweep(t + .1, 'sine', 200, 200, .01, .03, 1.1, 0, .25);
    }
  };
})();

/* ================= sound ================= */
/* The 3D instrument's own voice: a monophonic synth in Web Audio, wired like the original. Three oscillators and a
   noise source into the mixer, a 24 dB low-pass (two resonant stages, driven a little hot) with its own contour,
   then the loudness contour and the main output. Every knob and switch on the panel drives it (`ctl` holds their
   positions); the wheels bend the pitch and set how much modulation (oscillator 3 and noise, blended by MOD MIX)
   reaches the oscillators and/or the filter. Built on the first touch of a control, inside that gesture. */
const LOW_KEY = 41;   // the lowest key is an F; at 8' it sounds as F2
function createSynth(ctl){
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  const ctx = new AC(), now = () => ctx.currentTime;
  const REF = 440*Math.pow(2, (LOW_KEY - 69)/12);
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const konst = v => { const s = ctx.createConstantSource(); s.offset.value = v; s.start(); return s; };
  const set = (p, v, tc = .015) => p.setTargetAtTime(v, now(), tc);
  const hold = (p, t) => { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); } };

  // the WAVEFORM switch positions: triangle, shark tooth, saw, square, wide pulse, narrow pulse
  const H = 64, wave = f => { const re = new Float32Array(H), im = new Float32Array(H); for (let n = 1; n < H; n++) f(n, re, im); return ctx.createPeriodicWave(re, im); };
  const tri = (n, re, im) => { if (n % 2) im[n] = 8/(Math.PI*Math.PI*n*n)*(((n - 1)/2) % 2 ? -1 : 1); };
  const saw = (n, re, im) => { im[n] = 2/(Math.PI*n)*(n % 2 ? 1 : -1); };
  const pulse = d => (n, re) => { re[n] = 2*Math.sin(Math.PI*n*d)/(Math.PI*n); };
  const WAVES = [wave(tri), wave((n, re, im) => { tri(n, re, im); const t = im[n]; saw(n, re, im); im[n] = .5*im[n] + .5*t; }),
    wave(saw), wave(pulse(.5)), wave(pulse(.3)), wave(pulse(.12))];
  const OCT = [-4, -2, -1, 0, 1, 2];   // RANGE: LO (slow enough to be a modulation source), 32', 16', 8', 4', 2'

  // output: volume -> main switch and power -> a gentle limiter, so a screaming filter never clips
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = .003; limiter.release.value = .15;
  const out = gain(0), main = gain(0); out.connect(main); main.connect(limiter); limiter.connect(ctx.destination);

  // pitch in cents above the lowest key (glides), plus the pitch wheel
  const key = konst(0), bend = konst(0);
  const oscs = [0, 1, 2].map(() => { const o = ctx.createOscillator(); o.setPeriodicWave(WAVES[2]); o.frequency.value = REF; o.start(); bend.connect(o.detune); return o; });
  key.connect(oscs[0].detune); key.connect(oscs[1].detune);
  const osc3Key = gain(1); key.connect(osc3Key); osc3Key.connect(oscs[2].detune);   // OSC. 3 CONTROL

  // noise: white, or pink through a soft low-pass
  const nb = ctx.createBuffer(1, ctx.sampleRate*2, ctx.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random()*2 - 1;
  const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.start();
  const pinkF = ctx.createBiquadFilter(); pinkF.type = 'lowpass'; pinkF.frequency.value = 1200; pinkF.Q.value = .4;
  const white = gain(1), pink = gain(0), noiseOut = gain(1);
  noise.connect(white); noise.connect(pinkF); pinkF.connect(pink); white.connect(noiseOut); pink.connect(noiseOut);

  // mixer -> drive -> two low-pass stages -> loudness contour
  const mix = [gain(0), gain(0), gain(0)], mixN = gain(0), bus = gain(1.6);
  oscs.forEach((o, i) => { o.connect(mix[i]); mix[i].connect(bus); });
  noiseOut.connect(mixN); mixN.connect(bus);
  const drive = ctx.createWaveShaper(), curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++){ const x = i/(curve.length - 1)*2 - 1; curve[i] = Math.tanh(1.4*x)/Math.tanh(1.4); }
  drive.curve = curve; drive.oversample = '2x';
  const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
  f1.type = f2.type = 'lowpass'; f1.Q.value = .5;
  const vca = gain(0);
  bus.connect(drive); drive.connect(f1); f1.connect(f2); f2.connect(vca); vca.connect(out);
  // everything that moves the cutoff arrives in cents on the filters' detune: contour, keyboard, modulation
  const toCut = gain(1); toCut.connect(f1.detune); toCut.connect(f2.detune);
  const fEnv = gain(0), fAmt = gain(0); konst(1).connect(fEnv); fEnv.connect(fAmt); fAmt.connect(toCut);
  const track = gain(0); key.connect(track); track.connect(toCut);

  // modulation: oscillator 3 or the filter contour (OSC. 3 / FILTER EG) and noise or the LFO (NOISE / LFO), blended
  // by MOD MIX, scaled by the mod wheel, sent by OSC. MOD / FILTER MOD; the LFO's rate is on the left-hand panel
  const m3 = gain(1), mN = gain(0), wheel = gain(0), toOsc = gain(0), toFilt = gain(0);
  const lfo = ctx.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 1; lfo.start();
  const sOsc3 = gain(1), sEG = gain(0), sNoise = gain(1), sLFO = gain(0);
  oscs[2].connect(sOsc3); fEnv.connect(sEG); sOsc3.connect(m3); sEG.connect(m3);
  noiseOut.connect(sNoise); lfo.connect(sLFO); sNoise.connect(mN); sLFO.connect(mN);
  m3.connect(wheel); mN.connect(wheel);
  wheel.connect(toOsc); toOsc.connect(oscs[0].detune); toOsc.connect(oscs[1].detune);
  wheel.connect(toFilt); toFilt.connect(toCut);

  // A-440: the reference tone, straight to the output
  const ref = ctx.createOscillator(), refG = gain(0); ref.frequency.value = 440; ref.start(); ref.connect(refG); refG.connect(main);

  const K = n => ctl.k[n], W = n => !!ctl.sw[n];
  // contour times, following the printed dial: 10 ms, 200 ms, 600 ms, 1 s, 5 s and 10 s at their marks
  const TIME = [[0, .0015], [.1, .01], [.2, .2], [.4, .6], [.6, 1], [.7, 5], [.85, 10], [1, 14]];
  const time = x => { let i = 1; while (i < TIME.length - 1 && x > TIME[i][0]) i++; const [x0, t0] = TIME[i - 1], [x1, t1] = TIME[i]; return t0*Math.pow(t1/t0, Math.min(1, Math.max(0, (x - x0)/(x1 - x0)))); };
  let T = {};
  function refresh(){
    const tune = (K('tune') - .5)*500;   // TUNE: ±2.5 semitones, as printed (-2 … 2 at its marks)
    const fine = x => (x - .5)*15;   // FREQUENCY: a semitone per printed step, -7 … 7
    [[K('range1'), 0, K('wave1')], [K('range2'), fine(K('freq2')), K('wave2')], [K('range3'), fine(K('freq3')), K('wave3')]].forEach(([r, semis, w], i) => {
      set(oscs[i].frequency, REF*Math.pow(2, OCT[r] + semis/12 + tune/1200), .02);
      if (oscs[i].wave !== w){ oscs[i].wave = w; oscs[i].setPeriodicWave(WAVES[w]); }
    });
    const lvl = (x, on) => on ? x*x*.34 : 0;
    set(mix[0].gain, lvl(K('mix1'), W('on1'))); set(mix[1].gain, lvl(K('mix2'), W('on2'))); set(mix[2].gain, lvl(K('mix3'), W('on3')));
    set(mixN.gain, lvl(K('mixNoise'), W('onNoise'))*1.4);
    set(white.gain, W('white') ? 1 : 0); set(pink.gain, W('white') ? 0 : 2.2);
    const cut = 20*Math.pow(2, K('cutoff')*10);
    set(f1.frequency, cut); set(f2.frequency, cut);
    set(f2.Q, .5 + Math.pow(K('emphasis'), 1.6)*20);
    set(fAmt.gain, K('amount')*6000);
    set(track.gain, (W('kb1') ? 1/3 : 0) + (W('kb2') ? 2/3 : 0));
    set(osc3Key.gain, W('osc3Ctl') ? 1 : 0);
    set(m3.gain, 1 - K('modMix')); set(mN.gain, K('modMix'));
    set(sOsc3.gain, W('modSrc1') ? 0 : 1); set(sEG.gain, W('modSrc1') ? 1 : 0);
    set(sNoise.gain, W('modSrc2') ? 0 : 1); set(sLFO.gain, W('modSrc2') ? 1 : 0);
    set(lfo.frequency, .1*Math.pow(2, (K('lfoRate') ?? .45)*7.6), .05);   // LFO RATE: 0.1 to 19 Hz
    const w = Math.max(0, Math.min(1, ctl.mod)); set(wheel.gain, w*w);
    set(toOsc.gain, W('oscMod') ? 300 : 0); set(toFilt.gain, W('filterMod') ? 3600 : 0);
    set(bend.offset, ctl.bend*200, .008);
    set(out.gain, K('volume')*K('volume')*.8);
    set(main.gain, W('power') && W('main') ? 1 : 0, .03);
    set(refG.gain, W('power') && W('a440') ? .12 : 0, .02);
    T = {glide: K('glide') < .03 ? 0 : .004 + 2.5*Math.pow(K('glide'), 3),
      fA: time(K('fA')), fD: time(K('fD')), fS: K('fS'), lA: time(K('lA')), lD: time(K('lD')), lS: K('lS')};
  }
  refresh();

  // keys: the last one pressed sounds; playing legato moves the pitch without restarting the contours
  const held = [];
  function pitch(m, t){
    const c = (m - LOW_KEY)*100;
    hold(key.offset, t);
    if (T.glide) key.offset.setTargetAtTime(c, t, T.glide/3); else key.offset.setValueAtTime(c, t);
  }
  function contour(p, peak, A, D, S, t){ hold(p, t); p.linearRampToValueAtTime(peak, t + A); p.setTargetAtTime(peak*S, t + A, D/3); }
  function noteOn(m){
    if (ctx.state !== 'running') ctx.resume();
    const t = now(), i = held.indexOf(m); if (i >= 0) held.splice(i, 1);
    held.push(m); pitch(m, t);
    if (held.length === 1){ contour(fEnv.gain, 1, T.fA, T.fD, T.fS, t); contour(vca.gain, 1, T.lA, T.lD, T.lS, t); }
  }
  function noteOff(m){
    const i = held.indexOf(m); if (i < 0) return;
    held.splice(i, 1);
    const t = now();
    if (held.length){ pitch(held[held.length - 1], t); return; }
    // release with the decay times, as with the DECAY switch on
    hold(fEnv.gain, t); fEnv.gain.setTargetAtTime(0, t, T.fD/3);
    hold(vca.gain, t); vca.gain.setTargetAtTime(0, t, T.lD/3);
  }
  function allOff(){ [...held].forEach(noteOff); }
  document.addEventListener('visibilitychange', () => { if (document.hidden){ allOff(); ctx.suspend(); } else ctx.resume(); });
  return {ctx, refresh, noteOn, noteOff, allOff, wake(){ if (ctx.state !== 'running') ctx.resume(); }};
}

/* ================= 3D ================= */
let view3d = null;
// The model is a .gltf (JSON) whose geometry buffer is embedded as a base64 data: URI. GLTFLoader fetches
// data: URIs, which the artifact host's content security policy blocks, so decode the buffer here and hand
// the loader an in-memory GLB instead: header + JSON chunk + BIN chunk, each padded to 4 bytes.
// (site build) the model's file name carries a hash of its contents, so every new build is a new name and the file
// can be cached for good. The .glb is meshopt-compressed, losslessly (vercel/modelo-glb.mjs)
const MODEL_URL = 'model-d.e827dc60.glb';
async function loadModel(loader, url){
  // the request the page head started early (once): if it failed, ask again here
  const early = url === MODEL_URL && window.__model; window.__model = null;
  const res = (early && await early) || await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} al pedir ${url}`);
  if (url.endsWith('.glb')) return loader.parseAsync(await res.arrayBuffer(), '');
  const json = await res.json();
  const bufs = json.buffers || [];
  if (bufs.length !== 1 || typeof bufs[0].uri !== 'string' || !bufs[0].uri.startsWith('data:')) return loader.parseAsync(JSON.stringify(json), '');
  const b64 = bufs[0].uri.slice(bufs[0].uri.indexOf(',') + 1), raw = atob(b64);
  const bin = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
  delete bufs[0].uri; bufs[0].byteLength = bin.length;
  const js = new TextEncoder().encode(JSON.stringify(json));
  const jsLen = Math.ceil(js.length / 4) * 4, binLen = Math.ceil(bin.length / 4) * 4, total = 12 + 8 + jsLen + 8 + binLen;
  const out = new ArrayBuffer(total), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);   // 'glTF', v2
  dv.setUint32(12, jsLen, true); dv.setUint32(16, 0x4E4F534A, true);                           // 'JSON'
  u8.set(js, 20); u8.fill(0x20, 20 + js.length, 20 + jsLen);
  const o = 20 + jsLen;
  dv.setUint32(o, binLen, true); dv.setUint32(o + 4, 0x004E4942, true);                         // 'BIN\0'
  u8.set(bin, o + 8);
  return loader.parseAsync(out, '');
}

// shows the real cause in the viewer box, so a screenshot is enough to diagnose a failure
function showLoadError(msg, e){
  const detail = e ? String(e && (e.message || e.type || e)).slice(0, 220) : '';
  els.loading.hidden = false; els.loading.dataset.err = '1'; delete els.loading.dataset.i18n;
  els.loading.innerHTML = `<div><div>${esc(msg)}</div>${detail ? `<div style="margin-top:8px;font-size:12px;color:var(--faint);max-width:52ch">${esc(detail)}</div>` : ''}</div>`;
  console.error('[taller]', msg, e);
}
window.addEventListener('unhandledrejection', ev => { if (!view3d) showLoadError(t('err.unexpected'), ev.reason); });
window.addEventListener('error', ev => { if (!view3d && ev.message) showLoadError(t('err.unexpected'), ev.error || ev.message); });
async function init3D(){
  let THREE, OrbitControls, Reflector;
  try {
    THREE = await import('three');
    [{OrbitControls}, {Reflector}] = await Promise.all([
      import('three/addons/controls/OrbitControls.js'),
      import('three/addons/objects/Reflector.js')
    ]);
  } catch (e){
    showLoadError(t('err.viewer'), e);
    return null;
  }

  const vp = els.viewport;
  // dirty: the scene changed (shadow maps are drawn again). fxDirty: a frame is needed, but nothing that casts a
  // shadow moved (the camera, grass in the wind, confetti, the sunlit dust), so the shadow maps are kept
  let dirty = true, fxDirty = false, tween = null;
  // no preserveDrawingBuffer: the gallery's picture is copied right after its own render (compose), and keeping the
  // buffer costs on every frame on phones
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  // full resolution at rest; while the view moves it drops to ~70% and comes back a moment after it stops (the loop)
  const DPR_FULL = Math.min(devicePixelRatio || 1, 2), DPR_MOVE = Math.max(1, Math.round(DPR_FULL*70)/100);
  let dprNow = DPR_FULL, movedAt = -1e9;
  const sizeV = new THREE.Vector2();
  renderer.setPixelRatio(DPR_FULL);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // the shadow maps are drawn again only when something in the scene changes, never because the camera alone moved
  // (the loop and scene.onBeforeRender ask for them)
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  vp.prepend(renderer.domElement);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // what shiny surfaces reflect: a dark studio with long light panels, as in a product shoot, so chrome, gold and
  // acrylic get crisp highlights running along their edges instead of a flat grey room. It is rebuilt while the light
  // changes to golden hour: the studio panels dim and the sunlit window appears, so metals reflect the window.
  const ENV = {scene:new THREE.Scene(), studio:[], win:null, domeMat:null, rt:null, k:-1};
  {
    const env = ENV.scene;
    const dome = new THREE.SphereGeometry(100, 48, 24), col = [], p = dome.attributes.position;
    const lo = new THREE.Color(.42, .42, .44), mid = new THREE.Color(.05, .05, .055), hi = new THREE.Color(.02, .02, .022), c = new THREE.Color();
    for (let i = 0; i < p.count; i++){   // light floor below, dark horizon and ceiling
      const y = p.getY(i)/100;
      if (y < 0) c.copy(mid).lerp(lo, Math.min(1, -y*2.2)); else c.copy(mid).lerp(hi, y);
      col.push(c.r, c.g, c.b);
    }
    dome.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    ENV.domeMat = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide});
    env.add(new THREE.Mesh(dome, ENV.domeMat));
    const panel = (w, h, pos, look, k, tint = 0xffffff) => {
      const base = new THREE.Color(tint).multiplyScalar(k);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:base.clone(), side:THREE.DoubleSide}));
      m.position.set(...pos); m.lookAt(...look); env.add(m); ENV.studio.push({m, base});
    };
    panel(70, 34, [0, 80, 18], [0, 0, 0], 5.5);               // large softbox overhead
    panel(9, 90, [-72, 22, -22], [0, 10, 0], 9);              // tall strip, back left
    panel(9, 90, [70, 20, 34], [0, 10, 0], 7);                // tall strip, front right
    panel(110, 6, [0, 46, -70], [0, 0, 0], 10);               // long strip behind: draws the top edges
    panel(60, 14, [0, -6, 78], [0, 20, 0], 1.6, 0xffd9b0);    // warm low bounce in front
  }
  function rebuildEnv(k){   // k: 0 studio … 1 golden hour; skips tiny steps mid-transition
    if (k === ENV.k || (k > 0 && k < 1 && Math.abs(k - ENV.k) < .02)) return;
    ENV.k = k;
    ENV.studio.forEach(({m, base}) => m.material.color.copy(base).multiplyScalar(1 - .96*k));
    ENV.domeMat.color.setScalar(1 - .8*k);
    if (ENV.win) ENV.win.material.color.set(0xffb066).multiplyScalar(26*k);
    const old = ENV.rt; ENV.rt = pmrem.fromScene(ENV.scene, 0); scene.environment = ENV.rt.texture; if (old) old.dispose();
  }
  rebuildEnv(0);

  const camera = new THREE.PerspectiveCamera(28, 16/10, .5, 1000);
  // keep the instrument's width in frame on narrow or portrait screens: below 16:10, hold the horizontal angle
  // of view constant instead of the vertical one
  const BASE_FOV = 28, BASE_ASPECT = 1.6, HALF_TAN = Math.tan(BASE_FOV * Math.PI / 360) * BASE_ASPECT;
  function fitFov(){ camera.fov = camera.aspect >= BASE_ASPECT ? BASE_FOV : 2 * Math.atan(HALF_TAN / camera.aspect) * 180 / Math.PI; }
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = true; controls.screenSpacePanning = true; controls.panSpeed = .8;
  // the wheel zooms toward the point under the pointer and gets as close as a few centimetres, to look at the surface
  controls.zoomToCursor = true;
  controls.minDistance = 6; controls.zoomSpeed = 1.2; controls.maxDistance = 220; controls.maxPolarAngle = Math.PI*.49;
  const FREE_CAM = {minDistance:controls.minDistance, maxDistance:controls.maxDistance, maxPolarAngle:controls.maxPolarAngle};
  const VIEWS = { tres:{p:[60,62,104], t:[0,12,0]}, frente:{p:[0,48,122], t:[0,12,0]}, lateral:{p:[128,30,8], t:[0,11,0]}, arriba:{p:[0,136,30], t:[0,8,2]} };
  camera.position.set(...VIEWS.frente.p); controls.target.set(...VIEWS.frente.t); controls.update();

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(40, 85, 55); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left:-60, right:60, top:60, bottom:-60, near:10, far:260});
  key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xfff1e0, .55); fill.position.set(-60, 30, 40); scene.add(fill);

  // an even base light for the backdrop and the non-metal finishes (metals don't see it)
  const hemi = new THREE.HemisphereLight(0xffffff, 0xe4e4e8, 1.15); scene.add(hemi);

  /* stage: a studio cyclorama (the floor curves up into the back wall, no corner) that turns with the camera so it
     always stands behind the instrument, and fades into the page's own background at its edges; a halo of light on
     the wall behind the synth; and a faint reflection of the synth on the floor */
  const STAGE = {light:'#e6e6ea', dark:'#1b1b1f'};
  const stage = new THREE.Group(); scene.add(stage);
  const cycMat = new THREE.MeshStandardMaterial({color:STAGE.light, roughness:.95, envMapIntensity:.35, transparent:true, depthWrite:false, side:THREE.DoubleSide});
  cycMat.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vCycW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCycW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = 'varying vec3 vCycW;\n' + s.fragmentShader.replace('#include <dithering_fragment>',
      '#include <dithering_fragment>\ngl_FragColor.a *= (1.0 - smoothstep(200.0, 420.0, length(vCycW.xz))) * (1.0 - smoothstep(200.0, 420.0, vCycW.y));');
  };
  let halo;
  {
    const W = 1000, R = 70, zWall = -95, prof = [], pos = [], idx = [];
    for (let z = 460; z > zWall + R; z -= 20) prof.push([z, 0]);
    for (let i = 0; i <= 24; i++){ const a = i/24*Math.PI/2; prof.push([zWall + R - Math.sin(a)*R, R - Math.cos(a)*R]); }
    for (let y = R + 20; y <= 460; y += 25) prof.push([zWall, y]);
    prof.forEach(([z, y]) => pos.push(-W/2, y, z, W/2, y, z));
    for (let i = 0; i < prof.length - 1; i++){ const a = i*2; idx.push(a, a+1, a+2, a+1, a+3, a+2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const cyc = new THREE.Mesh(g, cycMat); cyc.receiveShadow = true; cyc.renderOrder = -3; stage.add(cyc);
    halo = new THREE.SpotLight(0xfff1df, 1.6, 0, .75, 1, 0);
    halo.position.set(0, 6, -40); halo.target.position.set(0, 120, -95); stage.add(halo, halo.target);
  }
  const contact = (() => { // soft contact shadow
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
    const g = c.createRadialGradient(128,128,10,128,128,128); g.addColorStop(0,'rgba(0,0,0,.55)'); g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0,0,256,256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(104, 62), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv), transparent:true, depthWrite:false}));
    m.rotation.x = -Math.PI/2; m.position.y = .03; m.renderOrder = -1; scene.add(m); return m;
  })();
  // floor reflection: a real mirror render of the synth (so it follows finishes, the folding panel and played keys),
  // softened and faded with distance from the instrument's footprint
  // half the size on touch screens: it is blurred anyway, and the blur keeps its width (uTexel stays 1/1024)
  const MIRROR_RES = matchMedia('(pointer: coarse)').matches ? 512 : 1024;
  const mirror = new Reflector(new THREE.PlaneGeometry(900, 900), {
    textureWidth: MIRROR_RES, textureHeight: MIRROR_RES, clipBias: .003,
    shader: {
      name: 'FloorReflection',
      uniforms: {color:{value:null}, tDiffuse:{value:null}, textureMatrix:{value:null}, uStrength:{value:.13}, uBox:{value:new THREE.Vector4(0, 0, 45, 25)}, uFade:{value:12}, uTexel:{value:new THREE.Vector2(1/1024, 1/1024)}},
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
        void main(){ vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uStrength; uniform vec4 uBox; uniform float uFade; uniform vec2 uTexel; varying vec4 vUv; varying vec3 vW;
        void main(){
          vec2 uv = vUv.xy / vUv.w;
          float dist = length(max(abs(vW.xz - uBox.xy) - uBox.zw, 0.0));
          float fade = pow(1.0 - smoothstep(0.0, uFade, dist), 1.6);
          float b = 1.0 + dist * .35;
          vec4 c = vec4(0.0);
          for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) c += texture2D(tDiffuse, uv + vec2(float(i), float(j)) * uTexel * b);
          c /= 25.0;
          gl_FragColor = vec4(c.rgb / max(c.a, 1e-4), c.a * uStrength * fade);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }
  });
  mirror.rotation.x = -Math.PI/2; mirror.position.y = .015; mirror.renderOrder = -2;
  Object.assign(mirror.material, {transparent:true, depthWrite:false});
  const fx = [];   // golden-hour air (dust, light shaft): left out of the mirror pass
  { // the mirror pass shows only the instrument: no backdrop or contact shadow, and the shadow maps are already fresh
    const draw = mirror.onBeforeRender;
    mirror.onBeforeRender = function(r, s, cam){
      stage.visible = contact.visible = false; fx.forEach(o => { o.visible = false; });
      const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
      draw.call(this, r, s, cam);
      stage.visible = contact.visible = true; fx.forEach(o => { o.visible = true; }); r.shadowMap.autoUpdate = au;
    };
  }
  scene.add(mirror);
  // keep the backdrop facing the camera, whatever the orbit; in golden hour the room holds still instead, since the
  // sun comes in through a fixed window
  let moodK = 0;
  let stageYWas = NaN;
  scene.onBeforeRender = (r, s, cam) => {
    if (!stage.visible) return;   // (the mirror's pass: its shadow maps are the main pass's)
    // runs before the shadow maps are drawn: a light that is off keeps its old map instead of drawing a new one, and
    // one that comes on draws it
    s.traverseVisible(o => {
      if (!o.isLight || !o.castShadow) return;
      const on = o.intensity > 0; if (on && !o.shadow.autoUpdate) r.shadowMap.needsUpdate = true; o.shadow.autoUpdate = on;
    });
    stage.rotation.y = Math.atan2(cam.position.x - controls.target.x, cam.position.z - controls.target.z) * (1 - moodK);
    stage.updateMatrixWorld(true);
    // the backdrop turned with the camera: if it carries anything that casts a shadow (a room's props), draw them again
    if (!(Math.abs(stage.rotation.y - stageYWas) < 1e-6)){
      stageYWas = stage.rotation.y;
      let casts = false; stage.traverseVisible(o => { if (o.castShadow) casts = true; });
      if (casts) r.shadowMap.needsUpdate = true;
    }
  };
  // the backdrop follows the page's light or dark theme; pictures for the gallery always use the light one
  const darkQ = matchMedia('(prefers-color-scheme: dark)');
  const pageDark = () => { const th = document.documentElement.dataset.theme; return th ? th === 'dark' : darkQ.matches; };
  const stageBase = new THREE.Color(), GOLD_CYC = new THREE.Color('#d9cbbd');
  const setStage = dark => { stageBase.set(dark ? STAGE.dark : STAGE.light); cycMat.color.copy(stageBase).lerp(GOLD_CYC, moodK); dirty = true; };
  setStage(pageDark());
  darkQ.addEventListener('change', () => setStage(pageDark()));
  new MutationObserver(() => setStage(pageDark())).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

  /* golden hour: the studio goes dark and a low, warm sun comes in through a venetian blind, striping the synth, the
     wall and the floor; dust floats in the slits of light. Switched from the "more" panel; the gallery always uses the
     studio light so every card reads as one collection */
  const SUN_POS = new THREE.Vector3(-135, 82, 190), SUN_TGT = new THREE.Vector3(12, 18, -42), SUN_ANG = .72;   // wide enough that the blind covers the whole wall in every allowed view
  // the sun striking the floor bounces warm light up into the front of the synth; a warm rim from behind-right
  // draws its outline against the dark wall
  const bounce = new THREE.SpotLight(0xffc48a, 0, 0, .4, 1, 0); bounce.position.set(-25, 8, 135); bounce.target.position.set(0, 14, 0); scene.add(bounce, bounce.target);   // aimed at the synth only, so the wall keeps its contrast
  const rim = new THREE.DirectionalLight(0xffd2a0, 0); rim.position.set(85, 55, -95); scene.add(rim);
  const blinds = (() => {   // what the sun projects: the slits of a venetian blind, slightly soft
    // the slits run across the whole beam and fade out softly toward its edges, so no window border shows at any zoom
    const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.filter = 'blur(2.5px)'; c.fillStyle = '#fff';
    const slats = 34, pitch = S/slats;
    for (let i = 0; i < slats; i++) c.fillRect(0, i*pitch + pitch*.46, S, pitch*.5);
    c.filter = 'none';
    c.save(); c.translate(S/2, S/2); c.scale(1, .82);
    const fade = c.createRadialGradient(0, 0, S*.36, 0, 0, S*.5);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(.5, 'rgba(0,0,0,.15)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = fade; c.fillRect(-S, -S, 2*S, 2*S); c.restore();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;   // no mipmaps: the slits stay crisp
  })();
  const sun = new THREE.SpotLight(0xffb066, 0, 0, SUN_ANG, .45, 0);   // soft cone edge: no torch-like rim on the wall
  sun.position.copy(SUN_POS); sun.target.position.copy(SUN_TGT); sun.map = blinds; sun.visible = false;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0003; sun.shadow.normalBias = .04; sun.shadow.radius = 3;
  sun.shadow.camera.near = 60; sun.shadow.camera.far = 600;
  scene.add(sun, sun.target);
  { // the sunlit window, for metals to reflect
    const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({map:blinds, color:0x000000, side:THREE.DoubleSide}));
    m.position.copy(SUN_POS).normalize().multiplyScalar(80); m.lookAt(0, 0, 0); ENV.scene.add(m); ENV.win = m;
  }
  // the sun's projection, so the dust and the shaft respect the blind's slits
  const sunMat = (() => {
    const c = new THREE.PerspectiveCamera(SUN_ANG * 360/Math.PI, 1, 1, 1000);
    c.position.copy(SUN_POS); c.lookAt(SUN_TGT); c.updateMatrixWorld(); c.updateProjectionMatrix();
    return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  })();
  const dust = (() => {
    const N = 2200, pos = new Float32Array(N*3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++){ pos[i*3] = -90 + Math.random()*170; pos[i*3+1] = Math.random()*95; pos[i*3+2] = -90 + Math.random()*150; seed[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
      uniforms:{uTime:{value:0}, uAmt:{value:0}, uOrigin:{value:SUN_POS}, uDir:{value:SUN_TGT.clone().sub(SUN_POS).normalize()}, uCos:{value:Math.cos(SUN_ANG)}, uScale:{value:600}, uColor:{value:new THREE.Color(1, .78, .52)}, uBlinds:{value:blinds}, uSunMat:{value:sunMat}},
      vertexShader: `attribute float aSeed; uniform float uTime, uAmt, uCos, uScale; uniform vec3 uOrigin, uDir; uniform mat4 uSunMat; uniform sampler2D uBlinds; varying float vA;
        void main(){
          vec3 p = position; float t = uTime * (.08 + aSeed * .12);
          p += vec3(sin(t + aSeed*40.0) * 6.0, sin(t*.7 + aSeed*13.0) * 4.0, cos(t*.9 + aSeed*21.0) * 6.0);
          float inBeam = smoothstep(uCos, uCos + .012, dot(normalize(p - uOrigin), uDir));
          vec4 sp = uSunMat * vec4(p, 1.0); float lit = texture2D(uBlinds, sp.xy / sp.w * .5 + .5).r;
          float tw = .55 + .45 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 50.0);
          vA = uAmt * inBeam * lit * tw * (.25 + .75 * aSeed);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (.12 + aSeed * .22) * uScale / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uColor; varying float vA;
        void main(){ float a = smoothstep(.5, .0, length(gl_PointCoord - .5)) * vA; if (a < .003) discard; gl_FragColor = vec4(uColor * a, a); }`
    });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; scene.add(pts); fx.push(pts); return pts;
  })();
  const shaft = (() => {   // the light in the air: a very faint cone carrying the same blind
    const L = SUN_POS.distanceTo(SUN_TGT) * 1.05, Rr = Math.tan(SUN_ANG) * L;
    const g = new THREE.ConeGeometry(Rr, L, 64, 1, true); g.translate(0, -L/2, 0); g.rotateX(-Math.PI/2);
    const m = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
      uniforms:{uAmt:{value:0}, uColor:{value:new THREE.Color(1, .72, .42)}, uBlinds:{value:blinds}, uSunMat:{value:sunMat}, uOrigin:{value:SUN_POS}, uLen:{value:L}},
      vertexShader: `varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uAmt, uLen; uniform vec3 uColor, uOrigin; uniform sampler2D uBlinds; uniform mat4 uSunMat; varying vec3 vW; varying vec3 vN;
        void main(){
          float face = pow(abs(dot(normalize(vN), normalize(cameraPosition - vW))), 2.5);
          vec4 sp = uSunMat * vec4(vW, 1.0); float lit = texture2D(uBlinds, sp.xy / sp.w * .5 + .5).r;
          float along = distance(vW, uOrigin) / uLen;
          float a = uAmt * .055 * face * lit * smoothstep(.15, .55, along) * (1.0 - smoothstep(.85, 1.0, along));
          gl_FragColor = vec4(uColor * a, a);
        }`
    });
    const mesh = new THREE.Mesh(g, m); mesh.position.copy(SUN_POS); mesh.lookAt(SUN_TGT); mesh.renderOrder = 5; mesh.visible = false;
    scene.add(mesh); fx.push(mesh); return mesh;
  })();
  const MOOD = {
    studio: {key:2.1, fill:.55, hemi:1.15, halo:1.6, sun:0, bounce:0, rim:0, cycEnv:.35, exp:.95, air:0, fillCol:new THREE.Color(0xfff1e0), sky:new THREE.Color(0xffffff), gnd:new THREE.Color(0xe4e4e8), haloCol:new THREE.Color(0xfff1df)},
    golden: {key:0, fill:.3, hemi:.72, halo:.55, sun:9, bounce:2.4, rim:1.4, cycEnv:.25, exp:1.12, air:1, fillCol:new THREE.Color(0xffd6a8), sky:new THREE.Color(0xd2b090), gnd:new THREE.Color(0x7a5638), haloCol:new THREE.Color(0xffb878)}
  };
  const GOLD_BG = new THREE.Color('#2a2421'), bgTmp = new THREE.Color();
  function applyMood(k){
    moodK = k;
    const A = MOOD.studio, B = MOOD.golden, L = (a, b) => a + (b - a)*k;
    key.intensity = L(A.key, B.key); fill.intensity = L(A.fill, B.fill); hemi.intensity = L(A.hemi, B.hemi);
    bounce.intensity = L(A.bounce, B.bounce); rim.intensity = L(A.rim, B.rim);
    halo.intensity = L(A.halo, B.halo); sun.intensity = L(A.sun, B.sun); sun.visible = k > 0;
    renderer.toneMappingExposure = L(A.exp, B.exp);
    fill.color.copy(A.fillCol).lerp(B.fillCol, k); hemi.color.copy(A.sky).lerp(B.sky, k); hemi.groundColor.copy(A.gnd).lerp(B.gnd, k);
    halo.color.copy(A.haloCol).lerp(B.haloCol, k);
    cycMat.color.copy(stageBase).lerp(GOLD_CYC, k); cycMat.envMapIntensity = L(A.cycEnv, B.cycEnv);
    dust.material.uniforms.uAmt.value = shaft.material.uniforms.uAmt.value = L(A.air, B.air);
    dust.visible = shaft.visible = k > 0;
    // the page behind the canvas darkens with the room, so the backdrop's edges melt into it
    vp.style.backgroundColor = k > 0 ? '#' + bgTmp.set(getComputedStyle(vp).getPropertyValue('--stage').trim() || '#f2f2f4').lerp(GOLD_BG, k).getHexString() : '';
    rebuildEnv(k);
    dirty = true;
  }
  let mood = 0, moodTo = 0;
  function setMood(golden){
    moodTo = golden ? 1 : 0;
    // golden hour is framed like a photo set: the camera glides to the 3/4 view and stays inside the sunlit part of
    // the room (front half, no panning, not too far or too close, not too low or too high), so the edges of the light
    // never show; the studio gets its free camera back
    const limit = () => {
      const g = !!moodTo;
      Object.assign(controls, g
        ? {minAzimuthAngle:-.85, maxAzimuthAngle:.85, minDistance:60, maxDistance:140, minPolarAngle:Math.PI*.22, maxPolarAngle:Math.PI*.45, enablePan:false, zoomToCursor:false}
        : {minAzimuthAngle:-Infinity, maxAzimuthAngle:Infinity, minDistance:FREE_CAM.minDistance, maxDistance:FREE_CAM.maxDistance, minPolarAngle:0, maxPolarAngle:FREE_CAM.maxPolarAngle, enablePan:true, zoomToCursor:true});
    };
    if (golden){ goView('tres'); setTimeout(limit, reduced ? 0 : 700); } else limit();
    if (reduced){ mood = moodTo; applyMood(mood); }
  }
  function stepMood(now, dt){
    if (mood !== moodTo){
      mood = Math.min(1, Math.max(0, mood + Math.sign(moodTo - mood) * dt/1.6));
      applyMood(mood < .5 ? 2*mood*mood : 1 - Math.pow(-2*mood + 2, 2)/2);
    }
    if (moodK > 0){   // the dust keeps drifting
      dust.material.uniforms.uTime.value = now/1000;
      dust.material.uniforms.uScale.value = renderer.domElement.height / (2*Math.tan(camera.fov*Math.PI/360));
      fxDirty = true;
    }
  }

  /* materials */
  const FIN = {mate:{r:.82, cc:0, ccr:.5}, satinado:{r:.52, cc:.25, ccr:.35}, brillante:{r:.28, cc:1, ccr:.06}};
  const TILE = {madera:60, cepillado:40, marmol:50, terrazo:22, metalizado:6, cuero:10, carbono:5, tela:2.5, oxido:45,
    panoro:40, carbonizada:30, hormigon:60, cobre:45};
  const BUMP = {cuero:1, carbono:1.5, tela:1.5, oxido:1.6};
  const mats = {};
  for (const z of TEX_ZONES) mats[z] = new THREE.MeshPhysicalMaterial({color:0xffffff});
  mats.knob = new THREE.MeshPhysicalMaterial({roughness:.36, clearcoat:.7, clearcoatRoughness:.12});   // glossy black bakelite
  mats.cap = new THREE.MeshPhysicalMaterial({roughness:.28, metalness:.85, clearcoat:.3});
  mats.pointer = new THREE.MeshPhysicalMaterial({roughness:.5});
  mats.rockerA = new THREE.MeshPhysicalMaterial({roughness:.35, clearcoat:.6});
  mats.rockerB = new THREE.MeshPhysicalMaterial({roughness:.35, clearcoat:.6});
  mats.wheels = new THREE.MeshPhysicalMaterial({roughness:.6});
  mats.lamp = new THREE.MeshStandardMaterial({roughness:.2, emissiveIntensity:1.7});
  mats.keysW = new THREE.MeshPhysicalMaterial({roughness:.32, clearcoat:.4, clearcoatRoughness:.2});
  mats.keysB = new THREE.MeshPhysicalMaterial({roughness:.3, clearcoat:.7, clearcoatRoughness:.15});
  Object.values(mats).forEach(m => { m.envMapIntensity = .6; m.userData.base = {roughness:m.roughness, metalness:m.metalness, clearcoat:m.clearcoat || 0, env:.6}; });
  mats.panel.envMapIntensity = mats.panel.userData.base.env = .28; mats.knob.envMapIntensity = mats.knob.userData.base.env = .55;
  const legendMats = [];
  const fixed = {
    white: new THREE.MeshPhysicalMaterial({color:'#f1ece0', roughness:.32, clearcoat:.4, clearcoatRoughness:.2}),
    black: new THREE.MeshPhysicalMaterial({color:'#121212', roughness:.3, clearcoat:.7, clearcoatRoughness:.15}),
    felt: new THREE.MeshStandardMaterial({color:'#0c0c0c', roughness:1}),
    dark: new THREE.MeshStandardMaterial({color:'#0a0a0a', roughness:.6}),
    metal: new THREE.MeshStandardMaterial({color:'#c9c9c9', roughness:.3, metalness:1})
  };
  const zoneTex = {}, bumpCache = {};
  function bumpTex(t){
    if (bumpCache[t]) return bumpCache[t];
    const P = pattern(t), cv = document.createElement('canvas'); cv.width = cv.height = TS;
    const c = cv.getContext('2d'), img = c.createImageData(TS,TS);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ const v = P.bump[i]*255; img.data[j] = img.data[j+1] = img.data[j+2] = v; img.data[j+3] = 255; }
    c.putImageData(img,0,0);
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1/TILE[t], 1/TILE[t]);
    return bumpCache[t] = tx;
  }
  // each material's own surface: [roughness, clearcoat]
  const SURF = {acero:[.26,0], oro:[.12,.4], acrilico:[.32,1], plastico:[.38,.35], goma:[.88,0], oxido:[.9,0]};
  // thickness map for the holographic film: soft noise, repeated about every 30 cm
  let holoTex = null;
  function holoMap(){
    if (holoTex) return holoTex;
    const n = fbm(5, 5, 3, 99), cv = document.createElement('canvas'); cv.width = cv.height = TS;
    const c = cv.getContext('2d'), img = c.createImageData(TS, TS);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ const v = 255*(.5 + .5*Math.sin(n[i]*14)); img.data[j] = img.data[j+1] = img.data[j+2] = v; img.data[j+3] = 255; }
    c.putImageData(img, 0, 0);
    holoTex = new THREE.CanvasTexture(cv); holoTex.wrapS = holoTex.wrapT = THREE.RepeatWrapping; holoTex.repeat.set(1/30, 1/30);
    return holoTex;
  }
  // thickness map for the iridescent coat: very soft and wide, so the hue drifts smoothly over the case
  let iriTex = null;
  function iriMap(){
    if (iriTex) return iriTex;
    const n = fbm(2, 2, 2, 7), cv = document.createElement('canvas'); cv.width = cv.height = TS;
    const c = cv.getContext('2d'), img = c.createImageData(TS, TS);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ const v = 255*(.25 + .75*n[i]); img.data[j] = img.data[j+1] = img.data[j+2] = v; img.data[j+3] = 255; }
    c.putImageData(img, 0, 0);
    iriTex = new THREE.CanvasTexture(cv); iriTex.wrapS = iriTex.wrapT = THREE.RepeatWrapping; iriTex.repeat.set(1/90, 1/90);
    return iriTex;
  }
  // rust roughness (green) and metalness (blue), following the same blotches as the rust color
  let rustTex = null;
  function rustORM(){
    if (rustTex) return rustTex;
    const P = pattern('oxido'), cv = document.createElement('canvas'); cv.width = cv.height = TS;
    const c = cv.getContext('2d'), img = c.createImageData(TS, TS);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ const a = P.A[i]; img.data[j] = 255; img.data[j+1] = 255*(.48 + .5*a); img.data[j+2] = 255*(.12*(1 - a) + .04*a); img.data[j+3] = 255; }
    c.putImageData(img, 0, 0);
    rustTex = new THREE.CanvasTexture(cv); rustTex.wrapS = rustTex.wrapT = THREE.RepeatWrapping; rustTex.repeat.set(1/TILE.oxido, 1/TILE.oxido);
    return rustTex;
  }
  // roughness (green) and metalness (blue) of the mapped materials on trial, from their own fields
  const ormCache = {};
  function trialORM(t){
    if (ormCache[t]) return ormCache[t];
    const f = trialFields(t), d = new Uint8Array(TS*TS*4);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ d[j] = 255; d[j+1] = 255*Math.min(1, Math.max(.02, f.R[i])); d[j+2] = 255*Math.min(1, Math.max(0, f.M[i])); d[j+3] = 255; }
    const tx = new THREE.DataTexture(d, TS, TS);
    Object.assign(tx, {wrapS:THREE.RepeatWrapping, wrapT:THREE.RepeatWrapping, magFilter:THREE.LinearFilter,
      minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true, anisotropy:maxAniso, needsUpdate:true});
    tx.repeat.set(1/TILE[t], 1/TILE[t]);
    return ormCache[t] = tx;
  }
  /* thickness of the dichroic coating: wide, slow swells, so each face sweeps through magenta, cyan, violet, gold
     and green as it turns, instead of a printed rainbow */
  let dichroTex = null;
  function dichroMap(){
    if (dichroTex) return dichroTex;
    const n = fbm(3, 3, 3, 431), n2 = fbm(7, 7, 2, 432), cv = document.createElement('canvas'); cv.width = cv.height = TS;
    const c = cv.getContext('2d'), img = c.createImageData(TS, TS);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ const v = 255*Math.min(1, Math.max(0, .15 + .7*n[i] + .3*(n2[i] - .5))); img.data[j] = img.data[j+1] = img.data[j+2] = v; img.data[j+3] = 255; }
    c.putImageData(img, 0, 0);
    dichroTex = new THREE.CanvasTexture(cv); dichroTex.wrapS = dichroTex.wrapT = THREE.RepeatWrapping; dichroTex.repeat.set(1/70, 1/70);
    return dichroTex;
  }
  /* spun aluminium for the knob caps: the lathe leaves fine concentric grooves, so the light runs across them in a
     radial fan (bright and dark wedges that turn as you move). Anisotropic reflection along the grooves, in each cap's
     own UVs (centred on its axis, from blender/model_d.py); fades out at the very centre, where the tool stopped. */
  let spunTex = null;
  function spunMap(){
    if (spunTex) return spunTex;
    const S = 256, d = new Uint8Array(S*S*4);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++){
      const x = (i + .5)/S - .5, y = (j + .5)/S - .5, r = Math.hypot(x, y) || 1e-6, k = 4*(j*S + i);
      d[k] = 255*(.5 - .5*y/r); d[k+1] = 255*(.5 + .5*x/r); d[k+2] = 255*Math.min(1, r/.06); d[k+3] = 255;
    }
    spunTex = new THREE.DataTexture(d, S, S);
    Object.assign(spunTex, {magFilter:THREE.LinearFilter, minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true, needsUpdate:true});
    return spunTex;
  }
  // grass undergrowth and velvet pile, filled in once the model is loaded: zone -> shell materials / meshes
  const SHELLS = 12, GRASS_H = .45, shellMats = {}, shellMeshes = {};
  const PILE = 14, PILE_H = .24, pileMats = {}, pileMeshes = {}, bladeMats = {};
  // plush ("Peluche"): a deep, dense pile of shells (see furShellMat)
  const FUR_SH = 28, FUR_SH_H = 1.3, furMats = {}, furMeshes = {};
  let furOn = false;
  // wind over the long grass: shared clock (seconds) for every blade, ticking only while grass is on
  const windT = {value:0}; let grassOn = false, windAt = 0;
  // black covers inside the case (panel module lining, board under the keys): hidden when the case is see-through
  const interiorMeshes = [];
  function useMap(z, m, t, col){
    const tx = new THREE.CanvasTexture(makeTexCanvas(t, col));
    tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(1/TILE[t], 1/TILE[t]); tx.anisotropy = maxAniso;
    zoneTex[z] = tx; m.map = tx; m.color.set('#ffffff');
    // the relief rides on the color's UVs (vMapUv is in color tiles, so scale it to the relief's own tile)
    setSurface(m, SURF_REL[t] ? t : null, TILE[t]);
  }

  /* printed pattern (Textura)
     - projected from three sides, so a tile is the same size on every part whatever its UVs
     - where it is printed: geometric patterns only on the case; graffiti on everything (panel, controls, keys)
     - ink is paint: it kills metalness, roughens the surface and makes glass opaque where it lands
     - parts on the tilting panel read the pattern in the panel's own frame, so the print stays put when it tilts
     - playable parts (keys, knobs, rockers, wheels) read it from their resting position, so it travels with them
     - one ink color for the whole instrument ("auto" contrasts with the case) */
  const blank = new THREE.DataTexture(new Uint8Array([0,0,0,0]), 1, 1); blank.needsUpdate = true;
  // hmap: the print's own height (paint body, paper layers, sticker thickness); med: the medium's roughness, its
  // height (cm), the step for its slope (in tiles) and how much it replaces the surface under it (ink soaks in, paint covers)
  const patU = {map:{value:blank}, scale:{value:14}, angle:{value:0}, amt:{value:0}, tint:{value:0},
    ink:{value:new THREE.Color('#000000')}, pivot:{value:new THREE.Matrix4()}, hmap:{value:blank}, med:{value:new THREE.Vector4(.55, 0, .001, 1)}};
  const GEO_PARTS = new Set(CASE_PARTS);
  /* dichroic glass: the coating reflects one band of colors and lets the complementary band through, so what you
     see through the glass is tinted the opposite way from its reflections, and both swing as the angle changes */
  const TRANSMISSION_CHUNK = THREE.ShaderChunk.transmission_fragment
    .replace('material.transmission = transmission;', 'material.transmission = transmission * ( 1.0 - patA );')
    .replace('totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );', `#ifdef USE_IRIDESCENCE
	if ( fx.y > 0.0 && material.iridescence > 0.0 ) {
		vec3 fr = material.iridescenceFresnel / max( max( max( material.iridescenceFresnel.r, material.iridescenceFresnel.g ), material.iridescenceFresnel.b ), 1e-3 );
		vec3 dt = max( vec3( 1.05 ) - 0.9 * fr, vec3( 0.03 ) );
		dt /= max( max( dt.r, dt.g ), dt.b );
		// and, exaggerated on purpose, the hue it lets through turns with the angle and the coating's thickness
		float nv = saturate( dot( normal, normalize( vViewPosition ) ) );
		float hh = fract( 0.9 * nv + 0.0016 * material.iridescenceThickness + 0.15 );
		vec3 hc = mix( vec3( 1.0 ), clamp( abs( mod( hh * 6.0 + vec3( 0.0, 4.0, 2.0 ), 6.0 ) - 3.0 ) - 1.0, 0.0, 1.0 ), 0.8 );
		transmitted.rgb *= mix( vec3( 1.0 ), dt * hc, fx.y );
	}
	#endif
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );`);
  if (!TRANSMISSION_CHUNK.includes('fx.y')) console.warn('dichroic: transmission chunk not patched');
  let patTex = null;
  /* velvet: looking straight into the pile you see down between the fibres, so it reads deep and dark; toward the
     edges you see the fibres from the side, lit along their length, so it brightens and goes soft. Rides on the
     relief normal, so the patches where the nap lies another way catch the light differently. */
  const VELVET_CHUNK = `if (velvet > 0.0){
  float vf = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 1.5);
  outgoingLight *= mix(1.0, mix(0.5, 1.75, vf), velvet);
}`;
  /* surface relief, so a close look finds a real surface and not a flat print:
     - surf: the relief of a mapped finish (wood pores, leather pebbles, brushing, rust crust), in its own UVs
     - det:  micro detail projected from three sides (polish waves, moulded grain, velvet nap, foil creases)
     Both are true heights in centimetres, turned into normals with the real size of the surface, so the relief
     keeps its depth at any zoom and fades by itself when its features get smaller than a pixel (mipmaps). */
  await detailReady;   // see detailReady: the page keeps drawing while it waits
  const detTex = new THREE.DataTexture(detailData(), TS, TS);
  Object.assign(detTex, {wrapS:THREE.RepeatWrapping, wrapT:THREE.RepeatWrapping, magFilter:THREE.LinearFilter,
    minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true, anisotropy:maxAniso, needsUpdate:true});
  const surfCache = {};
  function surfTex(t){
    if (surfCache[t]) return surfCache[t];
    const S = surfacePattern(t), d = new Uint8Array(TS*TS*4);
    for (let i = 0, j = 0; i < TS*TS; i++, j += 4){ d[j] = 255*Math.min(1, Math.max(0, S.H[i])); d[j+1] = 255*Math.min(1, Math.max(0, S.R[i])); d[j+3] = 255; }
    const tx = new THREE.DataTexture(d, TS, TS);
    Object.assign(tx, {wrapS:THREE.RepeatWrapping, wrapT:THREE.RepeatWrapping, magFilter:THREE.LinearFilter,
      minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true, anisotropy:maxAniso, needsUpdate:true});
    return surfCache[t] = tx;
  }
  // tile (cm) and depth (cm) of each mapped finish's relief, plus how much it changes the gloss and darkens the hollows
  const SURF_REL = {madera:{tile:10, h:.006, rough:.45, cav:.12}, panoro:{tile:40, h:.014, rough:0, cav:.12},
    carbonizada:{tile:30, h:.28, rough:0, cav:.45}, hormigon:{tile:60, h:.09, rough:0, cav:.25}, cobre:{tile:45, h:.05, rough:0, cav:.12},
    cepillado:{tile:6, h:.0011, rough:.8, cav:0},
    cuero:{tile:8, h:.022, rough:.7, cav:.18}, oxido:{tile:TILE.oxido, h:.06, rough:0, cav:.2}};
  /* micro detail per finish: w = mix of the four detail channels, tile and h (cm), rough = gloss change, cav = hollows
     darkened; m* = a second, much wider pass of the grain channel (waviness of polished metal, velvet nap) */
  const DET = {
    barniz:      {w:[1,0,0,0], tile:2.2, h:.0022, rough:.15},
    cepillado:   {w:[.15,.85,0,0], tile:5, h:.0012, rough:.35, mTile:28, mH:.006, mRough:.2},
    cuero:       {w:[.3,0,.5,.2], tile:2.6, h:.004, rough:.2, cav:.1},
    teclas:      {w:[1,0,0,0], tile:1.8, h:.0012, rough:.12, mTile:36, mH:.012},
    acero:       {w:[.15,.85,0,0], tile:4, h:.0014, rough:.4, mTile:30, mH:.012, mRough:.25},
    oro:         {w:[.55,.45,0,0], tile:2.4, h:.0012, rough:.4, mTile:34, mH:.018, mRough:.3},
    acrilico:    {w:[1,0,0,0], tile:2.2, h:.0009, rough:.2, mTile:40, mH:.02, mRough:.25},
    plastico:    {w:[.25,0,.75,0], tile:1.1, h:.0022, rough:.22, cav:.05, mTile:30, mH:.008},
    goma:        {w:[.5,0,.5,0], tile:.9, h:.003, rough:.1, cav:.08},
    oxido:       {w:[.4,0,0,.6], tile:4, h:.02, rough:.15, cav:.15},
    panoro:      {w:[.3,0,0,.7], tile:2.2, h:.0016, rough:.3, mTile:26, mH:.01, mRough:.15},
    cromo:       {w:[1,0,0,0], tile:3, h:.0002, rough:.05, mTile:44, mH:.005},
    carbonizada: {w:[.4,0,.2,.4], tile:2.4, h:.012, rough:.2, cav:.3},
    porcelana:   {w:[1,0,0,0], tile:5, h:.0007, rough:.06, mTile:22, mH:.016},
    hormigon:    {w:[.55,0,.3,.15], tile:1.4, h:.012, rough:.1, cav:.25},
    cobre:       {w:[.6,0,.1,.3], tile:2.6, h:.004, rough:.2, cav:.1},
    dicroico:    {w:[1,0,0,0], tile:3, h:.0002, rough:0, mTile:40, mH:.004},
    pelo:        {w:[.3,0,.7,0], tile:1.6, h:.012, cav:.45, mTile:12, mH:.12, mCol:.1},
    holografico: {w:[.1,0,0,.9], tile:7, h:.006, rough:.35, mTile:30, mH:.02},
    iridiscente: {w:[1,0,0,0], tile:2.2, h:.0009, rough:.15, mTile:30, mH:.018},
    terciopelo:  {w:[.3,0,.7,0], tile:1.6, h:.01, cav:.4, mTile:14, mH:.1, mCol:.07},
    musgo:       {w:[.45,0,.55,0], tile:1.3, h:.035, rough:.1, cav:.4, mTile:9, mH:.06, mCol:.18},
    suelo:       {w:[.6,0,.15,.25], tile:2.6, h:.06, cav:.45, mTile:12, mH:.08, mCol:.15}
  };
  function setDetail(m, det){
    const D = m.userData.det, d = det && DET[det]; if (!D) return;
    if (d){
      D.w.value.set(...d.w).divideScalar(d.w.reduce((a, b) => a + b, 0));
      D.p.value.set(d.tile, d.h, d.rough || 0, d.cav || 0); D.m.value.set(d.mTile || 1, d.mH || 0, d.mRough || 0, d.mCol || 0);
    } else { D.p.value.set(1, 0, 0, 0); D.m.value.set(1, 0, 0, 0); }
  }
  // colorTile: the color map's tile (cm), since the relief reads the color's UVs
  function setSurface(m, surf, colorTile = 1){
    const s = m.userData.surf, r = surf && SURF_REL[surf]; if (!s) return;
    if (r){ s.map.value = surfTex(surf); s.k.value = colorTile/r.tile; s.p.value.set(r.h, r.rough, r.cav); }
    else s.p.value.set(0, 0, 0);
  }
  function addPattern(k, m){
    m.userData.patOn = {value:0}; m.userData.geo = GEO_PARTS.has(k); m.userData.zone = k;
    m.userData.det = {w:{value:new THREE.Vector4()}, p:{value:new THREE.Vector4(1, 0, 0, 0)}, m:{value:new THREE.Vector4(1, 0, 0, 0)}};
    m.userData.surf = {map:{value:blank}, k:{value:1}, p:{value:new THREE.Vector3()}};
    m.userData.velvet = {value:0};
    m.userData.fx = {value:new THREE.Vector4()};   // x: glaze pooling (porcelain), y: dichroic transmission
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, {patMap:patU.map, patScale:patU.scale, patAngle:patU.angle, patAmt:patU.amt, patTint:patU.tint,
        patInk:patU.ink, patPivotM:patU.pivot, patOn:m.userData.patOn, patHMap:patU.hmap, patMed:patU.med,
        detMap:{value:detTex}, detW:m.userData.det.w, detP:m.userData.det.p, detM:m.userData.det.m,
        surfMap:m.userData.surf.map, surfK:m.userData.surf.k, surfP:m.userData.surf.p, velvet:m.userData.velvet, fx:m.userData.fx});
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float patPivot;\nattribute vec3 patRestP;\nattribute vec3 patRestN;\nuniform mat4 patPivotM;\nvarying vec3 vPatP;\nvarying vec3 vPatN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
vec4 patW = modelMatrix * vec4(transformed, 1.0);
vec3 patWN = normalize(mat3(modelMatrix) * objectNormal);
if (patPivot > 1.5){ patW = vec4(patRestP, 1.0); patWN = normalize(patRestN); }
else if (patPivot > 0.5){ patW = patPivotM * patW; patWN = normalize(mat3(patPivotM) * patWN); }
vPatP = patW.xyz; vPatN = patWN;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform sampler2D patMap; uniform float patScale; uniform float patAngle; uniform float patAmt; uniform float patTint; uniform float patOn; uniform vec3 patInk;
uniform sampler2D detMap; uniform vec4 detW; uniform vec4 detP; uniform vec4 detM;
uniform sampler2D surfMap; uniform float surfK; uniform vec3 surfP; uniform float velvet; uniform vec4 fx;
uniform sampler2D patHMap; uniform vec4 patMed;
varying vec3 vPatP; varying vec3 vPatN;
float patA = 0.0; vec3 patG = vec3(0.0);
float detS = 0.5, detMS = 0.5, surfS = 1.0, surfR = 0.5; vec3 detG = vec3(0.0); vec2 surfD = vec2(0.0), surfUv = vec2(0.0);
vec4 patAt(vec2 q){ float c = cos(patAngle), s = sin(patAngle); return texture2D(patMap, mat2(c, s, -s, c) * q / patScale); }
float patHt(vec2 q){ float c = cos(patAngle), s = sin(patAngle); return texture2D(patHMap, mat2(c, s, -s, c) * q / patScale).r * patMed.y; }
// the body of the print (paint, paper, vinyl): its height's slope along the surface, from one side
vec2 patSl(vec2 q, float e){ float h0 = patHt(q); return vec2(patHt(q + vec2(e, 0.0)) - h0, patHt(q + vec2(0.0, e)) - h0) / e; }
vec2 detHM(vec2 q){ return vec2(dot(texture2D(detMap, q / detP.x), detW), texture2D(detMap, q / detM.x).r); }
float detHt(vec2 q){ vec2 s = detHM(q); return s.x * detP.y + s.y * detM.y; }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
if (detP.y + detM.y > 0.0){
  // micro relief from three sides: height and its slope along the surface, in the frame the print uses
  vec3 dn = normalize(vPatN), tw = pow(abs(dn), vec3(4.0)); tw /= (tw.x + tw.y + tw.z);
  float e = detP.x / ${TS}.0, ws = 0.0; vec2 acc = vec2(0.0); vec3 g = vec3(0.0);
  if (tw.x > 0.02){ vec2 q = vPatP.zy, s = detHM(q); float h0 = s.x * detP.y + s.y * detM.y; acc += tw.x * s; ws += tw.x;
    g += tw.x * vec3(0.0, detHt(q + vec2(0.0, e)) - h0, detHt(q + vec2(e, 0.0)) - h0) / e; }
  if (tw.y > 0.02){ vec2 q = vPatP.xz, s = detHM(q); float h0 = s.x * detP.y + s.y * detM.y; acc += tw.y * s; ws += tw.y;
    g += tw.y * vec3(detHt(q + vec2(e, 0.0)) - h0, 0.0, detHt(q + vec2(0.0, e)) - h0) / e; }
  if (tw.z > 0.02){ vec2 q = vPatP.xy, s = detHM(q); float h0 = s.x * detP.y + s.y * detM.y; acc += tw.z * s; ws += tw.z;
    g += tw.z * vec3(detHt(q + vec2(e, 0.0)) - h0, detHt(q + vec2(0.0, e)) - h0, 0.0) / e; }
  acc /= max(ws, 1e-3); detS = acc.x; detMS = acc.y;
  detG = g / max(ws, 1e-3); detG -= dot(detG, dn) * dn;
  diffuseColor.rgb *= (1.0 - detP.w * (1.0 - detS)) * (1.0 + detM.w * (detMS - 0.5) * 2.0);
}
#ifdef USE_MAP
if (surfP.x > 0.0){
  // relief of the mapped finish, in its own UVs; slope by central differences, one texel apart
  surfUv = vMapUv * surfK; float tx = 1.0 / ${TS}.0;
  vec4 s0 = texture2D(surfMap, surfUv); surfS = s0.r; surfR = s0.g;
  surfD = vec2(texture2D(surfMap, surfUv + vec2(tx, 0.0)).r - texture2D(surfMap, surfUv - vec2(tx, 0.0)).r,
               texture2D(surfMap, surfUv + vec2(0.0, tx)).r - texture2D(surfMap, surfUv - vec2(0.0, tx)).r) * (surfP.x / (2.0 * tx));
  diffuseColor.rgb *= 1.0 - surfP.z * (1.0 - surfS);
}
#endif
if (patAmt * patOn > 0.0){
  // where a shading normal leans far from the real surface (smoothed across an edge), the print follows the surface
  vec3 pn = normalize(vPatN), gn = normalize(cross(dFdx(vPatP), dFdy(vPatP)));
  if (abs(dot(gn, pn)) < 0.6) pn = gn;
  vec3 w = pow(abs(pn), vec3(4.0)); w /= (w.x + w.y + w.z);
  vec4 pt = patAt(vPatP.zy) * w.x + patAt(vPatP.xz) * w.y + patAt(vPatP.xy) * w.z;
  patA = clamp(pt.a * patAmt, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(patInk, pt.rgb / max(pt.a, 0.001), patTint), patA);
  if (patMed.y > 0.0){
    float e = patScale * patMed.z;
    if (w.x > 0.02){ vec2 g = patSl(vPatP.zy, e); patG += w.x * vec3(0.0, g.y, g.x); }
    if (w.y > 0.02){ vec2 g = patSl(vPatP.xz, e); patG += w.y * vec3(g.x, 0.0, g.y); }
    if (w.z > 0.02){ vec2 g = patSl(vPatP.xy, e); patG += w.z * vec3(g.x, g.y, 0.0); }
    patG *= patAmt;
  }
}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor *= (1.0 + detP.z * (1.0 - 2.0 * detS)) * (1.0 + detM.z * (2.0 * detMS - 1.0));
#ifdef USE_MAP
if (surfP.x > 0.0) roughnessFactor *= mix(1.0, 0.5 + surfR, surfP.y);
#endif
roughnessFactor = clamp(roughnessFactor, 0.03, 1.0);
roughnessFactor = mix(roughnessFactor, patMed.x, patA * patMed.w);`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, patA * mix(1.0, patMed.w, 0.5));')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef USE_MAP
if (surfP.x > 0.0){
  // slope in UV space -> slope on the surface, through the screen-space frame of position and UV
  vec3 sp = - vViewPosition, dp1 = dFdx(sp), dp2 = dFdy(sp); vec2 du1 = dFdx(surfUv), du2 = dFdy(surfUv);
  vec3 c2 = cross(dp2, normal), c1 = cross(normal, dp1); float sdet = dot(dp1, c2);
  if (abs(sdet) > 1e-14){
    vec3 gu = (c2 * du1.x + c1 * du2.x) / sdet, gv = (c2 * du1.y + c1 * du2.y) / sdet;
    normal = normalize(normal - (surfD.x * gu + surfD.y * gv));
  }
}
#endif
if (detP.y + detM.y > 0.0){ vec3 dg = mat3(viewMatrix) * detG; normal = normalize(normal - (dg - dot(dg, normal) * normal)); }
if (patMed.y > 0.0 && patA > 0.0){ vec3 pg = mat3(viewMatrix) * patG; normal = normalize(normal - (pg - dot(pg, normal) * normal)); }
if (fx.x > 0.0){
  // glaze: it runs thin over the crowns and pools deeper at the edges, where you look through more of it,
  // so the color goes richer and a little cooler toward the turn of every edge
  float gv = saturate(dot(normal, normalize(vViewPosition)));
  vec3 deep = pow(diffuseColor.rgb, vec3(1.45)) * vec3(0.9, 0.95, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, deep, fx.x * pow(1.0 - gv, 2.2) * (1.0 - patA));
}`)
        .replace('#include <transmission_fragment>', TRANSMISSION_CHUNK)
        .replace('#include <opaque_fragment>', VELVET_CHUNK + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'pattern-v5';
  }
  Object.entries(mats).forEach(([k, m]) => { if (k !== 'lamp') addPattern(k, m); });
  /* confetti for the Confeti print: choosing it sets off one burst just above the instrument that throws the paper
     bits up and out; they flutter down swaying, settle where they land (on the case, the keys, the floor) and stay there,
     still. A version that opens with Confeti already on (and reduced motion) shows them already lying where they fell */
  let confetti = null, confettiOn = false, confAt = 0, confShown = false;
  function buildConfetti(){
    if (confetti || !gltf) return confetti;
    gltf.scene.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(gltf.scene), rnd = rng(9090);
    const cx = (bb.min.x + bb.max.x)/2, cz = (bb.min.z + bb.max.z)/2, wide = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
    let live = 0;
    const pal = ['#ff2d8a', '#19c3b2', '#ffd23a', '#ff7a1a', '#a6e22e', '#2b5bd7', '#ffffff', '#ff9cc4'];
    const mk = (g, n, metal) => {
      const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({side:THREE.DoubleSide, roughness:metal ? .22 : .6, metalness:metal ? 1 : 0}), n);
      m.frustumCulled = false; m.castShadow = false; m.userData.pass = true; m.raycast = () => {}; m.visible = false; scene.add(m); return m;
    };
    const rect = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(.5, 14);
    const meshes = [mk(rect, 1100, false), mk(circ, 600, false), mk(rect, 260, true)];
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(), col = new THREE.Color();
    const parts = [];
    const landAt = p => {
      ray.set(from.set(p.x, bb.max.y + 4, p.z), down);
      const hit = ray.intersectObject(gltf.scene, true).find(h => h.object.visible && h.face);
      if (hit){ p.ly = hit.point.y + .04; p.ln.copy(hit.face.normal).transformDirection(hit.object.matrixWorld); if (p.ln.y < 0) p.ln.negate(); p.gnd = false; }
      else { p.ly = confGround(p.x, p.z) + .25; p.ln.set(0, 1, 0); p.gnd = true; }
    };
    meshes.forEach((m, mi) => {
      for (let i = 0; i < m.count; i++){
        const p = {m, i, ax:new THREE.Vector3(), ln:new THREE.Vector3(), q:new THREE.Quaternion(), s:new THREE.Vector3()};
        if (mi === 1){ const d = .7 + .4*rnd(); p.s.set(d, d, 1); }
        else if (rnd() < .3){ p.s.set(.32 + .1*rnd(), 1.3 + .4*rnd(), 1); }
        else p.s.set(.7 + .4*rnd(), .9 + .5*rnd(), 1);
        col.set(mi === 2 ? ['#e8c25a', '#d9dde3', '#c7a6ff'][Math.floor(rnd()*3)] : pal[Math.floor(rnd()*pal.length)]);
        m.setColorAt(i, col);
        parts.push(p);
      }
      m.instanceColor.needsUpdate = true;
    });
    const Z = new THREE.Vector3(0, 0, 1), qa = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3();
    function place(p, t){
      if (p.state === 0){ p.q.setFromAxisAngle(p.ax, p.ang); P.set(p.x + Math.cos(t*p.fr + p.ph)*p.amp*.3, p.y, p.z + Math.sin(t*p.fr*.8 + p.ph)*p.amp*.3); }
      else { p.q.setFromUnitVectors(Z, p.ln).multiply(qa.setFromAxisAngle(Z, p.spin)); P.set(p.x, p.y, p.z); }
      p.m.setMatrixAt(p.i, M.compose(P, p.q, p.s));
    }
    const done = () => meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    // the burst: every bit leaves from a small spot over the middle of the instrument, up and out in every direction
    function burst(){
      for (const p of parts){
        const az = rnd()*6.283, el = .3 + 1.2*Math.pow(rnd(), .7), sp = 130 + rnd()*190;
        p.x = cx + (rnd() - .5)*4; p.y = bb.max.y + 6 + rnd()*3; p.z = cz + (rnd() - .5)*4;
        p.vx = Math.cos(el)*Math.cos(az)*sp*.6; p.vy = Math.sin(el)*sp; p.vz = Math.cos(el)*Math.sin(az)*sp*.5;
        p.vt = 13 + rnd()*10; p.ph = rnd()*6.28; p.fr = .8 + rnd()*1.6; p.amp = 2 + rnd()*5;
        p.ax.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); p.w = 8 + rnd()*10; p.ang = rnd()*6.28;
        p.state = 0; p.ly = -1e9; p.lset = 0;
        place(p, 0);
      }
      live = parts.length; confAt = 0; done();
    }
    // no burst: the bits already lie where they fell, around and on the instrument
    function settle(){
      for (const p of parts){
        const a = rnd()*6.283, r = Math.sqrt(rnd())*wide*.75;
        p.x = cx + Math.cos(a)*r; p.z = cz + Math.sin(a)*r*.8; landAt(p);
        p.y = p.ly; p.state = 1; p.spin = rnd()*6.28; place(p, 0);
      }
      live = 0; done();
    }
    // light paper: thrown hard, slowed fast by the air, then floating down at its own slow pace, swaying
    function step(now){
      const t = now/1000, dt = Math.min(.05, confAt ? (now - confAt)/1000 : 0); confAt = now;
      const drag = Math.exp(-1.8*dt), spinDown = Math.exp(-.6*dt);
      for (const p of parts){
        if (p.state !== 0) continue;
        p.vx *= drag; p.vz *= drag; p.vy = Math.max(-p.vt, p.vy*drag - 420*dt);
        p.x += p.vx*dt + Math.cos(t*p.fr + p.ph)*p.amp*dt*.6; p.y += p.vy*dt; p.z += p.vz*dt;
        p.ang += p.w*dt; p.w = Math.max(3, p.w*spinDown);
        // where it will land, found once it is coming down and no longer flying sideways (or it is already low),
        // and looked up again just above it, since the sway moves it a little on the way down
        if (p.vy < 0 && p.lset === 0 && (p.vx*p.vx + p.vz*p.vz < 36 || p.y < bb.max.y + 2)){ landAt(p); p.lset = 1; }
        else if (p.lset === 1 && p.y - p.ly < 5){ landAt(p); p.lset = 2; }
        if (p.y <= p.ly){ p.y = p.ly; p.state = 1; p.spin = rnd()*6.28; live--; }
        place(p, t);
      }
      done();
    }
    // the scene changed under it: the bits that lay on the floor go to the new one (the sideboard's top, the room's
    // floor); the ones on the instrument stay where they are
    function reground(){
      for (const p of parts) if (p.gnd && p.lset !== 0){
        p.ly = confGround(p.x, p.z) + .25;
        if (p.state === 1){ p.y = p.ly; place(p, 0); }
      }
      done();
    }
    // the gallery's pictures leave out the bits lying on the floor: only the ones on the instrument show
    const NONE = new THREE.Matrix4().makeScale(0, 0, 0);
    function floor(show){
      for (const p of parts) if (p.gnd && p.state === 1){ if (show) place(p, 0); else p.m.setMatrixAt(p.i, NONE); }
      done();
    }
    return confetti = {meshes, burst, settle, step, reground, floor, get live(){ return live; }};
  }
  // what is under the confetti that misses the instrument: the studio floor, or what each scene puts there
  let confGround = () => 0, groundMoved = null;   // groundMoved: the rear cable, whose loose plug lies on the same ground
  function confettiGround(fn){ confGround = fn || (() => 0); if (confetti){ confetti.reground(); dirty = true; } if (groundMoved) groundMoved(); }
  let patHTex = null;
  function setTexture(T, draft = false){
    const on = T.k !== 'ninguna', P = PAT_NEW[T.k];
    if (on){
      const tile = patternTile(T, draft);
      if (!patTex || patTex.image !== tile){
        if (patTex) patTex.dispose();
        patTex = new THREE.CanvasTexture(tile); patTex.wrapS = patTex.wrapT = THREE.RepeatWrapping;
        patTex.colorSpace = THREE.SRGBColorSpace; patTex.anisotropy = maxAniso; patU.map.value = patTex;
        // the body of the print, when its medium has one
        if (patHTex){ patHTex.dispose(); patHTex = null; }
        if (tile.hmap && P && MEDIUM[P.medium][1] > 0){
          patHTex = new THREE.CanvasTexture(tile.hmap); patHTex.wrapS = patHTex.wrapT = THREE.RepeatWrapping; patHTex.anisotropy = maxAniso;
        }
        patU.hmap.value = patHTex || blank;
      }
    }
    const md = P ? MEDIUM[P.medium] : [.55, 0, 1];
    patU.med.value.set(md[0], patU.hmap.value === blank ? 0 : md[1], 1.5/(P ? P.size : PT), md[2]);
    patU.amt.value = on ? T.intensidad/100 : 0; patU.scale.value = T.escala; patU.angle.value = T.angulo*Math.PI/180;
    patU.tint.value = isOwn(T.k) ? 1 : 0;   // the multicolor prints keep their own colors, whatever the ink
    patU.ink.value.set(inkFor(T, cfg.colors.cheeks));
    // where it is printed: the case, the case and the face, or everything
    const sup = T.sup || patSup(T.k);
    for (const m of Object.values(mats)) if (m.userData.patOn)
      m.userData.patOn.value = sup === 'todo' || m.userData.geo || (sup === 'panel' && m.userData.zone === 'panel') ? 1 : 0;
    // Confeti just chosen: one burst (the version the page opens with, or reduced motion: already settled)
    const wasOn = confettiOn;
    confettiOn = T.k === 'confeti';
    if (confettiOn && !wasOn && buildConfetti()){ if (confShown && !reduced) confetti.burst(); else confetti.settle(); }
    confShown = true;
    if (confetti) confetti.meshes.forEach(m => { m.visible = confettiOn; });
    dirty = true;
  }

  /* the materials on trial that the code below doesn't already know (acrylic and grass are tuned in place there).
     The case and the face carry the mapped ones in full; knobs, caps, pointers, rockers and wheels get a flat version */
  const TRIAL_3D = new Set(['panoro', 'cromo', 'carbonizada', 'pelo', 'dicroico', 'porcelana', 'hormigon', 'cobre']);
  const SEE_THROUGH = new Set(['acrilico', 'dicroico']);
  const TRIAL_FLAT = {panoro:['#eabb57', .24, 1], carbonizada:['#1c1b1a', .55, .45], hormigon:['#a19c94', .9, 0], cobre:['#c97c55', .36, 1]};
  function applyTrial(z, m, mat, col){
    m.metalness = 0; m.roughness = .5; m.clearcoat = 0; m.clearcoatRoughness = .1; m.envMapIntensity = 1;
    setDetail(m, mat);
    if (TRIAL_MAPPED.has(mat)){
      if (TEX_ZONES.includes(z)){ useMap(z, m, mat, col); m.roughnessMap = m.metalnessMap = trialORM(mat); m.roughness = 1; m.metalness = 1; }
      else { const [fc, r, mt] = TRIAL_FLAT[mat]; m.color.set(mat === 'hormigon' ? mix(fc, col, .2) : fc); m.roughness = r; m.metalness = mt; }
      m.envMapIntensity = {panoro:1.15, carbonizada:.85, hormigon:.5, cobre:1}[mat];
      // charcoal has a soft, cool shimmer at grazing angles, over its black
      if (mat === 'carbonizada'){ m.sheen = .7; m.sheenColor.set('#58606c'); m.sheenRoughness = .55; }
    } else if (mat === 'cromo'){
      // a mirror: no grain, no brushing; the room bends across every curve and edge
      m.color.set(mix('#f2f3f5', col, .08)); m.metalness = 1; m.roughness = .03; m.envMapIntensity = 1.35;
    } else if (mat === 'porcelana'){
      // a dense body under a thick glassy glaze: crisp reflections on top, the color richer where the glaze pools
      m.color.set(col); m.roughness = .34; m.clearcoat = 1; m.clearcoatRoughness = .03; m.envMapIntensity = .95;
      m.userData.fx.value.x = 1;
    } else if (mat === 'dicroico'){
      // clear glass under an interference coating: the reflections and what shows through change color with the angle
      // The case is clear; the face and the controls are the coating fused over black glass, as dichroic is so often
      // made, so the legend and the knobs keep reading
      m.roughness = .02; m.envMapIntensity = 1.6; m.ior = 1.52;
      m.iridescence = 1; m.iridescenceIOR = 2.5; m.iridescenceThicknessRange = [220, 640]; m.iridescenceThicknessMap = dichroMap();
      if (GEO_PARTS.has(z)){
        m.color.set('#ffffff'); m.transmission = .9; m.thickness = 1.4; m.attenuationColor.set(mix('#ffffff', col, .3)); m.attenuationDistance = 24;
        m.userData.fx.value.y = 1;
      } else { m.color.set(mix('#0b0b0e', col, .12)); m.metalness = .35; m.clearcoat = 1; m.clearcoatRoughness = .02; }
    } else if (mat === 'pelo'){
      // on the case, the shadowed roots under the long fur; on the face and the controls a short plush, so the legend reads
      const tone = furTone(col), piled = GEO_PARTS.has(z);
      m.color.set(mix(tone, '#000000', piled ? .62 : .4)); m.roughness = 1; m.envMapIntensity = .45;
      m.sheen = 1; m.sheenColor.set(tint(tone, .45)); m.sheenRoughness = .4;
      setDetail(m, piled ? 'pelo' : 'terciopelo');
    }
  }
  // Color comes from the part; the material (all parts but the keys) and the printed texture (all parts) are global.
  function applyZone(z, c = cfg){
    const col = c.colors[z];
    if (z === 'legend'){ legendMats.forEach(m => m.color.set(col)); return; }
    if (z === 'lamp'){ mats.lamp.color.set(col); mats.lamp.emissive.set(col); return; }
    if (z === 'body') interiorMeshes.forEach(o => { o.visible = !SEE_THROUGH.has(c.material); });
    const m = mats[z]; if (!m) return;
    const mat = c.material, b = m.userData.base;
    if (zoneTex[z]){ zoneTex[z].dispose(); zoneTex[z] = null; }
    m.map = null; m.bumpMap = null; m.bumpScale = 0;
    m.transmission = 0; m.thickness = 0; m.ior = 1.5; m.attenuationDistance = Infinity; m.attenuationColor.set('#ffffff');
    m.sheen = 0; m.iridescence = 0; m.iridescenceThicknessMap = null; m.roughnessMap = null; m.metalnessMap = null;
    m.userData.fx.value.set(0, 0, 0, 0);
    const keys = z === 'keysW' || z === 'keysB';
    setDetail(m, null); setSurface(m, null); m.userData.velvet.value = (mat === 'terciopelo' || (mat === 'pelo' && GEO_PARTS.has(z))) && !keys ? 1 : 0;
    if (mat === 'pasto') buildBlades();
    if (mat === 'pelo') buildFur();
    grassOn = mat === 'pasto'; bugs.forEach(b => { b.g.visible = grassOn; });
    furOn = mat === 'pelo';
    (shellMeshes[z] || []).forEach(sm => { sm.visible = mat === 'pasto' && !keys; });
    (shellMats[z] || []).forEach(sm => sm.color.set(grassTone(col)));
    (pileMeshes[z] || []).forEach(sm => { sm.visible = mat === 'terciopelo'; });
    (pileMats[z] || []).forEach(sm => { sm.color.set(col); sm.sheenColor.set(tint(col, .5)); });
    (furMeshes[z] || []).forEach(sm => { sm.visible = mat === 'pelo'; });
    (furMats[z] || []).forEach(sm => { sm.color.set(furTone(col)); if (sm.sheenColor) sm.sheenColor.set(tint(furTone(col), .55)); });
    m.envMapIntensity = b.env; m.clearcoatRoughness = .2;
    m.anisotropy = 0; m.anisotropyMap = null;
    // concrete and plush dress the case only: the face, the knobs and the switches keep the instrument's own finish
    const caseOnly = (mat === 'hormigon' || mat === 'pelo') && !GEO_PARTS.has(z);
    if (!keys && !caseOnly && TRIAL_3D.has(mat)) applyTrial(z, m, mat, col);
    else if (keys || caseOnly || mat === 'madera'){
      // "Madera" is the 1970 instrument: wood case, brushed aluminium shell, satin black face
      const t = keys ? null : CLASSIC_TEX[z];
      if (t){
        const fr = FIN[CLASSIC_FIN[z] || 'satinado'];
        useMap(z, m, t, col);
        m.metalness = t === 'cepillado' ? .85 : 0;
        m.roughness = t === 'cepillado' ? Math.max(.22, fr.r*.6) : fr.r;
        m.clearcoat = fr.cc; m.clearcoatRoughness = fr.ccr;
        setDetail(m, t === 'madera' ? 'barniz' : t);
      } else if (z === 'panel'){
        // the face: black paint with a soft satin sheen and a fine, even grain, as on the original
        m.color.set(col); m.metalness = 0; m.roughness = .56; m.clearcoat = 0;
        setDetail(m, 'plastico');
      } else {
        m.color.set(col); m.metalness = b.metalness; m.roughness = b.roughness; m.clearcoat = b.clearcoat;
        setDetail(m, CLASSIC_DET[z] || 'teclas');
      }
    } else if (mat === 'terciopelo'){
      // velvet: no gloss at all, deep where you look straight into the pile, the light rides on the fiber tips at
      // grazing angles; the nap lies in patches, so the sheen breaks up softly as it turns. On the case a real pile
      // stands on top (pile shells), so the base under it is the shadowed bottom of the fibers.
      const piled = GEO_PARTS.has(z);
      m.color.set(mix(col, '#000000', piled ? .55 : .4)); m.metalness = 0; m.roughness = 1; m.clearcoat = 0; m.envMapIntensity = .45;
      m.sheen = 1; m.sheenColor.set(tint(col, .45)); m.sheenRoughness = .42;
      setDetail(m, 'terciopelo');
    } else if (mat === 'iridiscente'){
      // a thin, even film over a deep coat: one smooth hue shift with the angle, no bands
      m.color.set(mix(col, '#000000', .5)); m.metalness = .85; m.roughness = .16; m.clearcoat = 1; m.clearcoatRoughness = .04; m.envMapIntensity = 1.3;
      m.iridescence = 1; m.iridescenceIOR = 1.6; m.iridescenceThicknessRange = [250, 650]; m.iridescenceThicknessMap = iriMap();
      setDetail(m, 'iridiscente');
    } else if (mat === 'holografico'){
      // foil: metal with a thin film whose thickness wanders, so the rainbow moves as you turn it
      m.color.set(tint(col, .55)); m.metalness = 1; m.roughness = .14; m.clearcoat = .6; m.envMapIntensity = 1.1;
      m.iridescence = 1; m.iridescenceIOR = 1.7; m.iridescenceThicknessRange = [180, 900]; m.iridescenceThicknessMap = holoMap();
      setDetail(m, 'holografico');
    } else if (mat === 'pasto'){
      // soil under the blades on the case; a short moss on the panel and controls so the legend stays readable
      const tone = grassTone(col);
      m.metalness = 0; m.clearcoat = 0;
      if (GEO_PARTS.has(z)){ m.color.set(mix(mix(tone, '#3b2a1a', .55), '#000000', .45)); m.roughness = 1; setDetail(m, 'suelo'); }
      else { m.color.set(tone); m.roughness = .9; m.sheen = 1; m.sheenColor.set(tint(tone, .3)); m.sheenRoughness = .55; setDetail(m, 'musgo'); }
    } else {
      const [rough, cc] = SURF[mat];
      m.roughness = rough; m.clearcoat = cc; m.clearcoatRoughness = .05; m.metalness = 0;
      setDetail(m, mat);
      if (mat === 'acero' || mat === 'oro'){
        const tone = metalTone(mat, col);
        m.metalness = 1; m.envMapIntensity = 1;
        if (mat === 'acero' && TEX_ZONES.includes(z)) useMap(z, m, 'cepillado', tone); else m.color.set(tone);
      } else if (mat === 'acrilico'){
        // translucent, not clear: a rough interior scatters what is behind it, the color builds up with depth,
        // and a polished coat on top keeps the crisp reflections of cast acrylic
        // See-through with a light blur: the black interior covers are hidden while it is on (see hideInterior),
        // so what shows through is the keybed, the underside of the keys and the inside of the panel module.
        m.color.set(mix('#ffffff', col, .5)); m.transmission = 1; m.thickness = 2.6; m.ior = 1.49;
        // on trial: a thicker slab, so the color gathers where the light crosses more of it (the polished edges)
        m.roughness = .09; m.attenuationColor.set(col); m.attenuationDistance = 9; m.envMapIntensity = 1.1;
        m.clearcoatRoughness = .03;
      } else if (mat === 'oxido'){
        // painted steel eaten by rust: where the paint survives it stays smoother, the crust is rough and dull
        if (TEX_ZONES.includes(z)){ useMap(z, m, 'oxido', col); m.roughnessMap = m.metalnessMap = rustORM(); m.roughness = 1; m.metalness = 1; }
        else { m.color.set(mix(mix(col, '#000000', .15), '#8a3f17', .6)); m.roughness = .9; m.metalness = .25; }
        m.clearcoat = 0; m.envMapIntensity = .7;
      } else if (mat === 'goma'){
        // rubber: very rough, almost no reflection, a soft-touch sheen at grazing angles
        m.color.set(col); m.envMapIntensity = .35;
        m.sheen = .35; m.sheenColor.set(tint(col, .25)); m.sheenRoughness = .85;
      } else m.color.set(col);
    }
    // turned metal caps keep the lathe's grain (the classic aluminium, steel, gold, foil)
    if (z === 'cap' && m.metalness > .5 && !TRIAL_3D.has(mat)){ m.anisotropy = .7; m.anisotropyMap = spunMap(); m.roughness = Math.max(m.roughness, .36); m.envMapIntensity = Math.max(m.envMapIntensity, 1.15); }
    patU.ink.value.set(inkFor(c.texture, c.colors.cheeks));
    m.needsUpdate = true;
  }

  /* model: GLB built in Blender by blender/model_d.py (centimetres, web axes) */
  const synth = new THREE.Group(); synth.name = 'Model D'; scene.add(synth);
  let gltf;
  try {
    const [{GLTFLoader}, {MeshoptDecoder}] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')
    ]);
    gltf = await loadModel(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), MODEL_URL);
  } catch (e){
    showLoadError(t('err.model'), e);
    return null;
  }
  // while the opening title is writing itself in, the heavy setup that follows (materials, textures, the first frame)
  // waits for its last word to land, so it can't make the words stutter; it then runs while the title stands still.
  // calmAt is unset until the title starts (and in the typography lab), and a wait over 2.5 s is not taken
  { const calm = (INTRO.calmAt || 0) - performance.now(); if (calm > 0 && calm < 2500) await new Promise(r => setTimeout(r, calm)); }
  const root = gltf.scene.getObjectByName('ModelD') || gltf.scene;
  root.scale.setScalar(1); root.position.y = .4;
  synth.add(gltf.scene);
  let followCable = null;   // lays the patch cable again when the panel tilts
  let routeCable = null;    // a scene sends the cable another way after the jack: routeCable(tail), or back with routeCable(null)
  let cableShot = null;     // for the gallery picture: hides the patch cable and its plug; returns how to show them again
  { // the floor reflection fades with distance from the instrument's footprint
    const bb = new THREE.Box3().setFromObject(gltf.scene), cx = (bb.min.x + bb.max.x)/2, cz = (bb.min.z + bb.max.z)/2;
    mirror.material.uniforms.uBox.value.set(cx, cz, (bb.max.x - bb.min.x)/2, (bb.max.z - bb.min.z)/2);
    // a single patch cable, plugged into a rear jack, falling to the floor and leaving the frame: an instrument in use
    const jacks = gltf.scene.getObjectByName('rear_jacks');
    if (jacks){
      // the audio output on the connector strip (seen from behind, the leftmost jack); the plug leaves square to the
      // strip, which faces up and back on the top end of the module, and the cable falls away behind the instrument
      gltf.scene.updateMatrixWorld(true);
      jacks.geometry.computeBoundingBox();
      const lb = jacks.geometry.boundingBox, fl = .5, UP = new THREE.Vector3(0, 1, 0);
      // a tail is the stretch of cable that lies on the ground, from where it lands behind the instrument to out of
      // frame (s: the end of the plug's boot; loose: the plug itself lies on the ground). By default: on the floor,
      // round the instrument's right side
      const floorTail = (s, loose) => [
        ...(loose ? [] : [new THREE.Vector3(s.x + 4, fl, bb.min.z - 12)]),
        new THREE.Vector3(bb.max.x + 10, fl, bb.min.z - 8), new THREE.Vector3(bb.max.x + 16, fl, bb.max.z - 6),
        new THREE.Vector3(bb.max.x + 6, fl, bb.max.z + 16), new THREE.Vector3(bb.max.x + 26, fl, bb.max.z + 34),
        new THREE.Vector3(bb.max.x + 70, fl, bb.max.z + 40), new THREE.Vector3(bb.max.x + 240, fl, bb.max.z + 70)];
      let tail = floorTail;
      // a 1/4" jack plug, along its +y from the jack's face (y = 0): the metal shaft that goes into the jack, with its
      // rounded tip and the black ring that splits tip from sleeve, then the collar, the chrome barrel with two grooves
      // and the rubber boot the cable comes out of (cm)
      const PLUG_OUT = 5.8;
      const plug = (() => {
        const g = new THREE.Group(), lathe = (pts, mat) => {
          const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40), mat);
          m.castShadow = m.receiveShadow = true; g.add(m); return m;
        };
        const metal = new THREE.MeshPhysicalMaterial({color:'#d8d9dc', metalness:1, roughness:.18});
        const rubber = new THREE.MeshPhysicalMaterial({color:'#111113', roughness:.72});
        lathe([[0, -3.05], [.17, -3.02], [.27, -2.94], [.3, -2.84], [.27, -2.74], [.21, -2.68], [.21, -2.6], [.318, -2.58], [.318, 0],
          [.5, 0], [.5, .34], [.6, .4], [.63, .5], [.63, 1.3], [.6, 1.34], [.6, 1.46], [.63, 1.5], [.63, 2.5], [.6, 2.54], [.6, 2.66],
          [.63, 2.7], [.63, 3.45], [.58, 3.55], [0, 3.55]], metal);
        lathe([[.3, -2.56], [.33, -2.54], [.33, -2.38], [.3, -2.36]], rubber);
        lathe([[0, 3.5], [.6, 3.5], [.6, 3.9], [.55, 4.6], [.49, 5.3], [.46, PLUG_OUT], [0, PLUG_OUT]], rubber);
        return g;
      })();
      // folding the panel down takes the jack strip inside the case: once the plug has no room (any point of it below
      // the side boards' top while still over the case), it comes out of the jack and falls behind the instrument,
      // onto whatever is under it there, where it lies on its side, tip toward the left and resting on the floor;
      // opening the panel lifts it back up and plugs it in again
      const cb = new THREE.Box3().setFromObject(gltf.scene.getObjectByName('cheek_R') || gltf.scene);
      const roomFor = (start, dir) => {
        for (let t = 0; t <= PLUG_OUT + .5; t += .5){ const y = start.y + dir.y*t, z = start.z + dir.z*t; if (y < cb.max.y + .3 && z > cb.min.z - .3) return false; }
        return true;
      };
      // poses: where the plug's origin is and which way its +y points
      const jackPose = () => {
        jacks.updateWorldMatrix(true, false);
        return {O: jacks.localToWorld(new THREE.Vector3(lb.max.x - .55, (lb.min.y + lb.max.y)/2, lb.min.z)),
          axis: new THREE.Vector3(0, 0, -1).transformDirection(jacks.matrixWorld)};
      };
      const TILT = Math.sin(5.5*Math.PI/180);   // lying down, the barrel rests on the ground and the tip just touches it
      const restPose = x => {
        const z = cb.min.z - 6, g = confGround(x, z);
        return {O: new THREE.Vector3(x, g + .63 - .4*TILT, z), axis: new THREE.Vector3(1, TILT, -.25).normalize(), g};
      };
      // the cable from the boot: it leaves straight; plugged in, it bends over right away and hangs down behind
      // the instrument to the ground; lying down (or falling) it goes from the boot to the tail. The points are only a
      // guide: corner cutting (Chaikin) rounds every bend into a stiff cable's wide curve, still leaving the boot
      // along its axis
      const smooth = P => {
        for (let n = 0; n < 4; n++){
          const Q = [P[0]];
          for (let i = 0; i < P.length - 1; i++) Q.push(P[i].clone().lerp(P[i + 1], .25), P[i].clone().lerp(P[i + 1], .75));
          Q.push(P[P.length - 1]); P = Q;
        }
        return P;
      };
      const cableFrom = (O, axis, loose) => {
        const s = O.clone().addScaledVector(axis, PLUG_OUT - .2), P = [s, s.clone().addScaledVector(axis, 1.5)];
        if (!loose){   // as tight as a cable bends: over and straight down, just clear of the case's back
          const back = new THREE.Vector3(axis.x, 0, axis.z - .3).normalize();
          const over = s.clone().addScaledVector(axis, 2.5).addScaledVector(back, 4), z = Math.min(over.z - 2, cb.min.z - 1.6);
          P.push(over, new THREE.Vector3(over.x + .5, over.y - 5, z), new THREE.Vector3(over.x + 1, confGround(over.x, z) + 8, z - .5));
        }
        return new THREE.CatmullRomCurve3(smooth([...P, ...tail(s, loose)]), false, 'centripetal');
      };
      const tube = new THREE.Mesh(new THREE.TubeGeometry(cableFrom(jackPose().O, jackPose().axis, false), 400, .42, 14, false),
        new THREE.MeshPhysicalMaterial({color:'#0d0d0f', roughness:.42, clearcoat:.4, clearcoatRoughness:.4}));
      tube.castShadow = tube.receiveShadow = true;
      scene.add(tube, plug);
      const draw = (O, axis, loose) => {
        plug.position.copy(O); plug.quaternion.setFromUnitVectors(UP, axis);
        const old = tube.geometry; tube.geometry = new THREE.TubeGeometry(cableFrom(O, axis, loose), 400, .42, 14, false); old.dispose();
        dirty = true;
      };
      // the fall: the plug slides out of the jack, then drops with gravity, turning to lie down; it bounces once.
      // Back in: it rises from the ground to just off the jack and slides in
      let plugged = null, fall = null;
      const PULL = 3.2, ease = k => k*k*(3 - 2*k);
      const qOf = axis => new THREE.Quaternion().setFromUnitVectors(UP, axis);
      const step = f => {
        if (fall !== f) return;   // a newer fall took over
        const k = Math.min(1, (performance.now() - fall.t0)/fall.dur), J = jackPose(), R = restPose(J.O.x);
        const pre = J.O.clone().addScaledVector(J.axis, PULL), O = new THREE.Vector3(), q = new THREE.Quaternion();
        if (!fall.in){
          const A = fall.from, P = A.O.clone().addScaledVector(A.axis, PULL), k1 = Math.min(1, k/.2), k2 = Math.max(0, (k - .2)/.8);
          if (k2 === 0){ O.copy(A.O).addScaledVector(A.axis, PULL*ease(k1)); q.copy(qOf(A.axis)); }
          else {
            O.lerpVectors(P, R.O, k2);
            const drop = k2 < .8 ? (k2/.8)**2 : 1 - .07*Math.sin((k2 - .8)/.2*Math.PI);   // gravity, then one small bounce
            O.y = P.y + (R.O.y - P.y)*drop;
            q.slerpQuaternions(qOf(A.axis), qOf(R.axis), ease(Math.min(1, k2/.8)));
          }
        } else {
          const k1 = Math.min(1, k/.75), k2 = Math.max(0, (k - .75)/.25);
          const A = fall.from;   // where it was: lying down, or still falling if the panel opened again mid-way
          if (k2 === 0){ O.lerpVectors(A.O, pre, ease(k1)); q.slerpQuaternions(qOf(A.axis), qOf(J.axis), ease(k1)); }
          else { O.copy(pre).addScaledVector(J.axis, -PULL*ease(k2)); q.copy(qOf(J.axis)); }
        }
        const axis = UP.clone().applyQuaternion(q);
        draw(O, axis, !fall.in);
        if (k < 1) requestAnimationFrame(() => step(f)); else fall = null;
      };
      followCable = () => {
        const J = jackPose(), want = roomFor(J.O, J.axis);
        if (want !== plugged){
          const first = plugged === null; plugged = want;
          if (!first && !reduced){
            fall = {t0: performance.now(), dur: want ? 650 : 900, in: want, from: {O: plug.position.clone(), axis: UP.clone().applyQuaternion(plug.quaternion)}};
            const f = fall; requestAnimationFrame(() => step(f)); return;
          }
        }
        if (fall) return;   // the fall in progress draws every frame
        if (plugged) draw(J.O, J.axis, false); else { const R = restPose(J.O.x); draw(R.O, R.axis, true); }
      };
      followCable();
      cableShot = () => {
        const tv = tube.visible, pv = plug.visible; tube.visible = plug.visible = false;
        return () => { tube.visible = tv; plug.visible = pv; };
      };
      routeCable = fn => { tail = fn || floorTail; followCable(); dirty = true; };
      groundMoved = () => { followCable(); dirty = true; };
    }
  }
  const panelGroup = gltf.scene.getObjectByName('panel_pivot');

  const canvasTex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
  const decalMat = (map, rough = .6) => new THREE.MeshStandardMaterial({map, transparent:true, roughness:rough, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2});
  // the panel's legend, sharp enough to read up close where the graphics card allows it; drawn again once the
  // lettering's web fonts have arrived
  const legendW = renderer.capabilities.maxTextureSize >= 8192 && !matchMedia('(pointer: coarse)').matches ? 6144 : 4096;
  const legendCv = drawLegendCanvas(undefined, legendW), legendTex = canvasTex(legendCv);
  // the left-hand panel: PITCH and MOD. in front of the wheels, LFO RATE under its knob, GLIDE and DECAY under the levers
  const wheelCv = document.createElement('canvas');
  const drawWheelLegend = () => {
    const W = 512, H = 1040; wheelCv.width = W; wheelCv.height = H;
    const c = wheelCv.getContext('2d'); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const put = (s, u, v, px) => {
      c.save(); c.font = `700 ${px}px "Archivo", ${FONT}`; if ('letterSpacing' in c) c.letterSpacing = (px*.12) + 'px';
      c.translate(u*W, v*H); c.scale(1.1, 1); c.fillText(s, 0, 0); c.restore();
    };
    put('PITCH', .257, .93, 30); put('MOD.', .771, .93, 30);
    put('LFO RATE', .2, .317, 22);
    // GLIDE and DECAY sit one behind the other over the MOD wheel: each name just behind its lever, ON past its raised end
    put('GLIDE', .70, .116, 19); put('ON', .936, .187, 17); put('DECAY', .70, .236, 19); put('ON', .936, .306, 17);
  };
  drawWheelLegend();
  const wheelTex = canvasTex(wheelCv);
  const legendPanelMat = decalMat(legendTex, .55);
  const legendWheelMat = decalMat(wheelTex);
  legendMats.push(legendPanelMat, legendWheelMat);
  if (document.fonts) Promise.all(LEGEND_FONTS.map(f => document.fonts.load(f))).then(() => {
    drawLegendCanvas(legendCv, legendW); legendTex.needsUpdate = true;
    drawWheelLegend(); wheelTex.needsUpdate = true; dirty = true;
  }).catch(() => {});
  const nameCv = document.createElement('canvas'); nameCv.width = 1024; nameCv.height = 439;   // the badge's lettering area, 7 × 3 cm
  const nameTex = canvasTex(nameCv);
  let nameMesh = null;

  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    const mn = (o.material && o.material.name) || '';
    if (o.name === 'legend_panel' || o.name === 'legend_wheels'){
      o.material = o.name === 'legend_panel' ? legendPanelMat : legendWheelMat;
      o.castShadow = false; o.userData.pass = true;
    } else if (o.name === 'name_plate'){
      o.material = decalMat(nameTex, .7); o.castShadow = false; o.userData.pass = true; nameMesh = o;
    } else if (mn === 'fixed_interior'){
      interiorMeshes.push(o);
    } else if (mn === 'fixed_white_key' || mn === 'fixed_black_key'){
      const k = mn === 'fixed_white_key' ? 'keysW' : 'keysB';
      o.material = mats[k]; o.userData.zone = k;
    } else if (mn.startsWith('zone_') && mats[mn.slice(5)]){
      o.material = mats[mn.slice(5)];
    } else if (o.material){
      o.material.envMapIntensity = .6;
    }
  });
  // no badge on the name board: the black plate and its lettering come off, the wood stays plain
  ['badge', 'name_plate'].forEach(n => { const o = gltf.scene.getObjectByName(n); if (o) o.removeFromParent(); });

  /* playable parts: the model merges all keys into one mesh, all knobs into another, and so on. Cut them back into
     one piece per key / knob / rocker / wheel, each inside a group whose origin is its real hinge or axis:
     - keys pivot far behind their back end, so the front dips most, like a real keyboard
     - knobs turn on their own axis (knob body, aluminium cap and index line together)
     - rockers flip on their hinge, wheels roll on their axle */
  const parts = [], partMeshes = [];
  {
    // triangles of a geometry, as vertex-index triplets, grouped by keyOf(triangle index, centroid)
    function groupTris(geo, keyOf){
      const pos = geo.attributes.position, idx = geo.index, n = idx ? idx.count/3 : pos.count/3;
      const vi = i => idx ? idx.getX(i) : i, c = new THREE.Vector3(), out = new Map();
      for (let t = 0; t < n; t++){
        const a = vi(3*t), b = vi(3*t + 1), d = vi(3*t + 2);
        c.set(pos.getX(a) + pos.getX(b) + pos.getX(d), pos.getY(a) + pos.getY(b) + pos.getY(d), pos.getZ(a) + pos.getZ(b) + pos.getZ(d)).divideScalar(3);
        const k = keyOf(a, c); let g = out.get(k); if (!g) out.set(k, g = []); g.push(a, b, d);
      }
      return out;
    }
    // connected pieces, welding vertices that share a position (seams split them in the file)
    function pieces(geo){
      const pos = geo.attributes.position, n = pos.count, up = new Int32Array(n).map((_, i) => i), seen = new Map();
      const find = i => { while (up[i] !== i){ up[i] = up[up[i]]; i = up[i]; } return i; };
      const unite = (a, b) => { a = find(a); b = find(b); if (a !== b) up[a] = b; };
      for (let i = 0; i < n; i++){
        const k = `${Math.round(pos.getX(i)*500)},${Math.round(pos.getY(i)*500)},${Math.round(pos.getZ(i)*500)}`;
        const j = seen.get(k); if (j === undefined) seen.set(k, i); else unite(i, j);
      }
      const idx = geo.index, tris = idx ? idx.count/3 : n/3, vi = i => idx ? idx.getX(i) : i;
      for (let t = 0; t < tris; t++){ unite(vi(3*t), vi(3*t + 1)); unite(vi(3*t), vi(3*t + 2)); }
      return [...groupTris(geo, a => find(a)).values()];
    }
    // a new geometry from some triangles of another, with every attribute
    function subGeo(geo, tri){
      const remap = new Map(), order = [], index = tri.map(v => { let r = remap.get(v); if (r === undefined){ r = order.length; remap.set(v, r); order.push(v); } return r; });
      const g = new THREE.BufferGeometry(), get = ['getX', 'getY', 'getZ', 'getW'];
      for (const [name, at] of Object.entries(geo.attributes)){
        const s = at.itemSize, arr = new Float32Array(order.length*s);
        order.forEach((v, i) => { for (let k = 0; k < s; k++) arr[i*s + k] = at[get[k]](v); });
        g.setAttribute(name, new THREE.BufferAttribute(arr, s));
      }
      g.setIndex(index);
      return g;
    }
    const box3 = (geo, tri) => { const b = new THREE.Box3(), p = new THREE.Vector3(), pos = geo.attributes.position; for (const v of tri) b.expandByPoint(p.fromBufferAttribute(pos, v)); return b; };
    // a group at `origin` (in the parent's frame) holding the given pieces, moved so they stay where they were
    function mount(parent, origin, list){
      const g = new THREE.Group(); g.position.copy(origin); parent.add(g);
      for (const {src, geo} of list){
        geo.translate(-origin.x, -origin.y, -origin.z);
        const m = new THREE.Mesh(geo, src.material);
        m.name = src.name; m.castShadow = src.castShadow; m.receiveShadow = src.receiveShadow; m.userData = {...src.userData};
        g.add(m); partMeshes.push(m);
      }
      return g;
    }
    const byName = n => gltf.scene.getObjectByName(n);
    const retire = (...ms) => ms.forEach(m => { m.parent.remove(m); m.geometry.dispose(); });

    // keys (each white cap takes along the dark key body under it)
    const bodies = byName('key_bodies'), bodyP = bodies ? pieces(bodies.geometry).map(tri => ({tri, b: box3(bodies.geometry, tri)})) : [];
    for (const [name, black] of [['keys_white', false], ['keys_black', true]]){
      const src = byName(name); if (!src) continue;
      for (const tri of pieces(src.geometry)){
        const b = box3(src.geometry, tri), hinge = new THREE.Vector3((b.min.x + b.max.x)/2, b.min.y, b.min.z - 6);
        const list = [{src, geo: subGeo(src.geometry, tri)}];
        if (!black) bodyP.filter(p => { const cx = (p.b.min.x + p.b.max.x)/2; return cx > b.min.x && cx < b.max.x; }).forEach(p => list.push({src: bodies, geo: subGeo(bodies.geometry, p.tri)}));
        const g = mount(src.parent, hinge, list);
        // how far the front edge travels: a white key goes down about 4.5 mm, a black one a little less
        const max = (black ? .38 : .45)/(b.max.z - hinge.z);
        parts.push({kind:'key', g, x:hinge.x, v:0, vel:0, target:0, apply: v => { g.rotation.x = v*max; }});
      }
      retire(src);
    }
    if (bodies) retire(bodies);

    // knobs: find each one from its cap (a closed disc), then hand every triangle of the body, cap and index
    // line to the nearest cap; the index line also tells where the knob points right now. The panel's knobs turn
    // in the module; LFO RATE sits on the left-hand panel
    for (const [kbN, kcN, kpN, frame] of [['knobs', 'knob_caps', 'knob_pointers', 'panel'], ['lfo_knob', 'lfo_cap', 'lfo_pointer', 'plate']]){
      const kb = byName(kbN), kc = byName(kcN), kp = byName(kpN);
      if (!(kb && kc && kp)) continue;
      const centers = pieces(kc.geometry).map(tri => { const b = box3(kc.geometry, tri); return new THREE.Vector3((b.min.x + b.max.x)/2, 0, (b.min.z + b.max.z)/2); });
      const nearest = c => { let best = 0, bd = Infinity; centers.forEach((p, i) => { const d = (p.x - c.x)**2 + (p.z - c.z)**2; if (d < bd){ bd = d; best = i; } }); return best; };
      const split = src => groupTris(src.geometry, (a, c) => nearest(c));
      const body = split(kb), cap = split(kc), ptr = split(kp);
      // a knob turns about 300°: from 7 o'clock to 5 o'clock, 0 = pointing up the panel
      const LIM = 150*Math.PI/180;
      centers.forEach((c, i) => {
        const list = [[kb, body], [kc, cap], [kp, ptr]].filter(([, m]) => m.has(i)).map(([src, m]) => ({src, geo: subGeo(src.geometry, m.get(i))}));
        const pg = list.find(l => l.src === kp);
        let a0 = 0;
        if (pg){ pg.geo.computeBoundingBox(); const q = pg.geo.boundingBox.getCenter(new THREE.Vector3()); a0 = Math.atan2(q.x - c.x, -(q.z - c.z)); }
        const g = mount(kb.parent, c, list);
        parts.push({kind:'knob', frame, g, a0, min:-LIM, max:LIM, v:a0, vel:0, target:a0, apply: v => { g.rotation.y = -(v - a0); }});
      });
      retire(kb, kc, kp);
    }

    // rockers, as on the original: most paddles lie across and rock left/right about the panel's vertical (on = the
    // right end pressed, next to its ON, so the left end stands up); the narrow upright ones (OSC. 3 CONTROL,
    // WHITE/PINK, POWER) rock up/down (on = the top end pressed). The hinge is a little above the panel face; the
    // white marks of the two black selectors ride on their paddles
    const TILT = .13, rockerParts = [];
    for (const name of ['rockers_mixer', 'rockers_control', 'rockers_black']){
      const src = byName(name); if (!src) continue;
      const pos = src.geometry.attributes.position;
      for (const tri of pieces(src.geometry)){
        const b = box3(src.geometry, tri), hinge = new THREE.Vector3((b.min.x + b.max.x)/2, .1, (b.min.z + b.max.z)/2);
        let top = tri[0]; for (const v of tri) if (pos.getY(v) > pos.getY(top)) top = v;
        const g = mount(src.parent, hinge, [{src, geo: subGeo(src.geometry, tri)}]);
        let p;
        if (b.max.x - b.min.x > b.max.z - b.min.z){
          const s = pos.getX(top) > hinge.x ? 1 : -1;   // +1: the right end stands up
          p = {kind:'rocker', g, up: s < 0, v:0, vel:0, target:0, apply: v => { g.rotation.z = -2*TILT*s*v; }};
        } else {
          const s = pos.getZ(top) > hinge.z ? 1 : -1;   // +1: the bottom end (toward the hinge) stands up
          p = {kind:'rocker', g, up: s > 0, v:0, vel:0, target:0, apply: v => { g.rotation.x = 2*TILT*s*v; }};
        }
        parts.push(p); rockerParts.push(p);
      }
      retire(src);
    }
    const marks = byName('rocker_marks');
    if (marks){
      for (const tri of pieces(marks.geometry)){
        const c = box3(marks.geometry, tri).getCenter(new THREE.Vector3());
        let best = null, bd = Infinity;
        for (const p of rockerParts){ const d = (p.g.position.x - c.x)**2 + (p.g.position.z - c.z)**2; if (d < bd){ bd = d; best = p; } }
        if (!best) continue;
        const geo = subGeo(marks.geometry, tri); geo.translate(-best.g.position.x, -best.g.position.y, -best.g.position.z);
        const m = new THREE.Mesh(geo, marks.material);
        m.name = marks.name; m.castShadow = true; m.receiveShadow = true; m.userData = {...marks.userData};
        best.g.add(m); partMeshes.push(m);
      }
      retire(marks);
    }

    // wheels: pitch (with the center mark, springs back to the middle) and modulation (stays where you leave it)
    const wh = byName('wheels'), mark = byName('pitch_center_mark');
    if (wh){
      const ws = pieces(wh.geometry).map(tri => ({tri, b: box3(wh.geometry, tri)})).sort((p, q) => p.b.min.x - q.b.min.x);
      ws.forEach(({tri, b}, i) => {
        const list = [{src: wh, geo: subGeo(wh.geometry, tri)}];
        if (i === 0 && mark){ const all = groupTris(mark.geometry, () => 0).get(0); list.push({src: mark, geo: subGeo(mark.geometry, all)}); }
        const g = mount(wh.parent, b.getCenter(new THREE.Vector3()), list);
        parts.push({kind:'wheel', g, spring: i === 0, min:-.6, max:.6, v:0, vel:0, target:0, apply: v => { g.rotation.x = v; }});
      });
      retire(wh); if (mark) retire(mark);
    }
    partMeshes.forEach(m => { m.userData.part = parts.find(p => p.g === m.parent); });
  }

  /* the panel as an instrument: name every control by where it sits on the panel (legend coordinates, as in
     blender/model_d.py), set them to a starting patch and let each one drive the sound.
     Starting patch: a warm two-saw lead; oscillator 3 idles at LO as a slow vibrato that the mod wheel brings in. */
  const ctl = {k:{}, sw:{}, bend:0, mod:0};
  // the instrument greets the visitor switched off; once the opening camera flight lands, POWER flips on by itself,
  // silently (its sound is only for a hand on POWER), and the pilot lamp warms up (a short flicker, then steady). lampGain: how bright a scene makes the
  // lamp read while it is on (more at night); off is always dark
  let powerPart = null, poweredUp = false, landedAt = 0, lampLvl = 0, lampTo = 0, lampGain = 1;
  let voice = null;
  const ensureVoice = () => voice || (voice = createSynth(ctl));
  const touchSound = () => { if (voice) voice.refresh(); };
  const hushSong = () => { if (window.ModelDMusic) window.ModelDMusic.hush(); };  {
    // panel millimetres (as in the legend and in blender/model_d.py) -> the module's own x, z in cm
    const at = (u, v) => [(u - PANEL_W/2)/10, -17.4 + v/10];
    const nearest = (kind, u, v) => {
      const [x, z] = at(u, v); let best = null, bd = Infinity;
      for (const p of parts) if (p.kind === kind && p.frame !== 'plate'){ const d = (p.g.position.x - x)**2 + (p.g.position.z - z)**2; if (d < bd){ bd = d; best = p; } }
      return best;
    };
    const DEG = Math.PI/180, STEPS = SWITCH_STEPS.map(a => a*DEG);   // rotary switch detents, under their printed marks
    // name: [u, v, starting value 0..1 | detent index for the rotary switches]
    const KNOBS = {tune:[43.2,55.5,.5], glide:[20.7,102.3,.1], modMix:[62.5,102.5,0],
      range1:[123.6,31.5,3,1], wave1:[206.7,31.5,2,1], range2:[123.6,78,3,1], freq2:[164.4,78,.506], wave2:[206.7,78,2,1],
      range3:[123.6,125,0,1], freq3:[164.4,125,.62], wave3:[206.7,125,0,1],
      mix1:[248.4,34,.8], mixExt:[331.2,57,0], mix2:[248.4,80,.75], mixNoise:[331.2,103,0], mix3:[248.4,126,.6],
      cutoff:[425.7,34,.44], emphasis:[467.1,34,.38], amount:[508.8,34,.5],
      fA:[425.7,77,.06], fD:[467.1,77,.42], fS:[508.8,77,.4], lA:[425.7,126,.03], lD:[467.1,126,.42], lS:[508.8,126,.85],
      volume:[550.1,34,.7], phones:[550.3,126,.6]};
    const knobAt = {lfoRate: [parts.find(p => p.kind === 'knob' && p.frame === 'plate'), .45]};
    for (const [name, [u, v, v0, stepped]] of Object.entries(KNOBS)) knobAt[name] = [nearest('knob', u, v), v0, stepped];
    for (const [name, [p, v0, stepped]] of Object.entries(knobAt)){
      if (!p) continue;
      p.name = name;
      if (stepped){ p.steps = STEPS; p.v = p.target = STEPS[v0]; }
      else p.v = p.target = p.min + v0*(p.max - p.min);
      p.apply(p.v);
      p.onMove = v => {
        ctl.k[name] = p.steps ? p.steps.reduce((b, s, i) => Math.abs(s - v) < Math.abs(p.steps[b] - v) ? i : b, 0) : (v - p.min)/(p.max - p.min);
        touchSound();
      };
      p.onMove(p.v);
    }
    // name: [u, v, on at the start]
    const SWITCHES = {oscMod:[87.2,56.5,true], osc3Ctl:[95.5,126,false], modSrc1:[20.8,135,false], modSrc2:[62.7,135,false],
      on1:[289.3,34,true], onExt:[289.3,57,false], on2:[289.3,80,true], onNoise:[289.3,103,false], on3:[289.3,126,false],
      white:[361.3,103.3,true], filterMod:[391,33.8,false], kb1:[391,55.8,true], kb2:[391,77.5,false],
      main:[586.5,34.2,true], a440:[551,80,false], power:[620.5,125.5,false]};
    for (const [name, [px, py, on]] of Object.entries(SWITCHES)){
      const p = nearest('rocker', px, py); if (!p) continue;
      p.name = name;
      p.v = p.target = on === p.up ? 0 : 1; p.apply(p.v);
      p.onToggle = () => {
        ctl.sw[name] = p.up === (p.target === 0);
        if (name === 'power'){ lampTo = ctl.sw.power ? 1.7 : 0; dirty = true; }
        if (name === 'a440' && ctl.sw.a440 && voice) hushSong();
        touchSound();
      };
      p.onToggle();
    }
    powerPart = parts.find(p => p.name === 'power') || null;
    mats.lamp.emissiveIntensity = lampLvl = lampTo;   // dark until POWER comes on
    const [pitchW, modW] = parts.filter(p => p.kind === 'wheel');
    if (pitchW) pitchW.onMove = v => { ctl.bend = -v/pitchW.max; touchSound(); };   // pushed away: up
    if (modW){
      modW.v = modW.target = modW.max; modW.apply(modW.v);   // starts pulled all the way back: no modulation
      modW.onMove = v => { ctl.mod = (modW.max - v)/(modW.max - modW.min); touchSound(); };
      modW.onMove(modW.v);
    }
    // keys, left to right from the low F, black and white together
    parts.filter(p => p.kind === 'key').sort((a, b) => a.x - b.x).forEach((p, i) => { p.midi = LOW_KEY + i; });
  }

  function setName(n){
    // silver lettering on the black badge of the name board
    const c = nameCv.getContext('2d'), s = String(n || '').trim().slice(0,32).toLowerCase();
    c.clearRect(0,0,1024,439);
    if (!s){ nameTex.needsUpdate = true; dirty = true; return; }   // no name: the badge stays plain black
    let size = 170;
    c.font = `700 ${size}px ${FONT}`;
    while (size > 40 && c.measureText(s).width > 900){ size -= 6; c.font = `700 ${size}px ${FONT}`; }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const g = c.createLinearGradient(0, 130, 0, 310); g.addColorStop(0, '#f4f4f2'); g.addColorStop(1, '#a9aaa8');
    c.fillStyle = g; c.fillText(s, 512, 222);
    nameTex.needsUpdate = true; dirty = true;
  }

  const pivotMeshes = new Set(); panelGroup.traverse(o => { if (o.isMesh) pivotMeshes.add(o); });
  gltf.scene.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.userData.patOn) return;
    const n = o.geometry.attributes.position.count;
    o.geometry.setAttribute('patPivot', new THREE.Float32BufferAttribute(new Float32Array(n).fill(pivotMeshes.has(o) ? 1 : 0), 1));
  });
  /* fur on the case, as stacked shells: copies of each case part pushed a little further out along the normal.
     Each shell only keeps what is still inside a strand at that height, so the strands taper toward the tip.
     Shells share the parts' geometry and the panel anchoring, so they stay rooted when the panel tilts.
     - grass ("Pasto"): a dense short undergrowth (thatch, some dry blades) under the long blades further down
     - velvet ("Terciopelo"): a 2 mm pile of fine fibres in tufts, so the case looks plush and its edges go soft */
  const shellVert = (sh, hU) => sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float patPivot;\nuniform mat4 patPivotM;\nuniform float ' + hU + ';\nvarying vec3 vShP;\nvarying vec3 vShN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(objectNormal) * ' + hU + ';')
    .replace('#include <project_vertex>', `#include <project_vertex>
vec4 shW = modelMatrix * vec4(transformed, 1.0); vec3 shN = normalize(mat3(modelMatrix) * objectNormal);
if (patPivot > 0.5){ shW = patPivotM * shW; shN = normalize(mat3(patPivotM) * shN); }
vShP = shW.xyz; vShN = shN;`);
  const SHELL_Q = 'vec3 an = abs(vShN); vec2 q = (an.x > an.y && an.x > an.z) ? vShP.zy : ((an.y > an.z) ? vShP.xz : vShP.xy);';
  function shellMat(i){
    const m = new THREE.MeshStandardMaterial({roughness:.8}), k = (i + 1)/SHELLS;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, {shellK:{value:k}, shellH:{value:k*GRASS_H}, patPivotM:patU.pivot});
      sh.vertexShader = shellVert(sh, 'shellH');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform float shellK; varying vec3 vShP; varying vec3 vShN; float shMod = 1.0; vec3 shTint = vec3(1.0);
float shHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{
  ${SHELL_Q}
  q /= 0.075;
  vec2 cell = floor(q), f = fract(q) - 0.5;
  // every blade leans its own way as it rises, so the turf is tousled instead of combed
  vec2 lean = vec2(shHash(cell + 7.0), shHash(cell + 11.0)) - 0.5;
  f -= (vec2(shHash(cell), shHash(cell + 17.0)) - 0.5) * 0.45 + lean * shellK * 0.8;
  float h = 0.3 + 0.7 * shHash(cell + 3.1);
  if (shellK > h) discard;
  if (length(f) > 0.36 * (1.0 - shellK / h)) discard;
  shMod = mix(0.12, 0.6, shellK) * (0.8 + 0.4 * shHash(cell + 5.0));
  shTint = mix(vec3(1.0), vec3(1.35, 1.12, 0.5), step(0.86, shHash(cell + 23.0)));
}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= shMod * shTint;');
    };
    m.customProgramCacheKey = () => 'grass-shell-v2';
    return m;
  }
  function pileMat(i){
    const m = new THREE.MeshPhysicalMaterial({roughness:1, sheen:1, sheenRoughness:.4}), k = (i + 1)/PILE;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, {pileK:{value:k}, pileH:{value:k*PILE_H}, patPivotM:patU.pivot, detMap:{value:detTex}});
      sh.vertexShader = shellVert(sh, 'pileH');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform float pileK; uniform sampler2D detMap; varying vec3 vShP; varying vec3 vShN; const float velvet = 1.0;`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{
  ${SHELL_Q}
  // tufts of fibres (the detail map's round bumps, ~0.35 mm) gathered in soft clumps; up close each tuft is a
  // tapered strand, from afar the mipmaps blend them into an even pile
  float v = texture2D(detMap, q / 2.0).b * (0.7 + 0.6 * texture2D(detMap, q / 7.0).r);
  if (v < pileK * 0.95) discard;
}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.3, 1.0, pileK * pileK);')
        .replace('#include <opaque_fragment>', VELVET_CHUNK + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'velvet-pile-v1';
    return m;
  }
  /* plush ("Peluche"): a soft toy's pile, about 1.3 cm deep and very dense. Fine fibres (~0.45 mm) gather in soft
     tufts a few millimetres across, longer in the middle of each tuft; dark down at the roots, light and fuzzy at the
     tips, glowing at the edges where you see along the fibres. It is soft, so it bows instead of standing: the nap
     leans a little in broad patches, more toward the tips. And it doesn't sway like grass: now and then a slow, soft
     swell rolls through the pile, as if a hand had just passed over it. The shells rise along a normal partly
     smoothed across the corners, so the pile puffs out and rounds every edge instead of splitting there. */
  function furShellMat(i){
    const m = new THREE.MeshPhysicalMaterial({roughness:.9, sheen:1, sheenRoughness:.45}), k = (i + 1)/FUR_SH;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, {furK:{value:k}, furH:{value:k*FUR_SH_H}, patPivotM:patU.pivot, detMap:{value:detTex}, windT});
      sh.vertexShader = shellVert(sh, 'furH')
        .replace('#include <common>', '#include <common>\nattribute vec3 furN;')
        .replace('transformed += normalize(objectNormal) * furH;', 'transformed += normalize(mix(objectNormal, furN, 0.75)) * furH;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform float furK; uniform sampler2D detMap; uniform float windT; varying vec3 vShP; varying vec3 vShN; float furS = 1.0;
float fuHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{
  ${SHELL_Q}
  vec2 nap = (texture2D(detMap, q / 45.0).rg - 0.5) * 0.9;
  float swell = sin(dot(vShP.xz, vec2(0.09, 0.05)) + vShP.y * 0.07 - windT * 0.55) * (0.5 + 0.5 * sin(windT * 0.21 + vShP.x * 0.02));
  nap += vec2(0.55, 0.35) * swell;
  q += nap * furK * furK * 0.6;
  float tuft = texture2D(detMap, q / 4.2).b;
  vec2 cq = q / 0.05, cell = floor(cq), f = fract(cq) - 0.5;
  f -= (vec2(fuHash(cell), fuHash(cell + 17.0)) - 0.5) * 0.6;
  float h = (0.5 + 0.5 * fuHash(cell + 3.1)) * (0.62 + 0.48 * tuft);
  if (furK > h) discard;
  if (length(f) > 0.52 * (1.0 - 0.55 * furK / h)) discard;
  furS = mix(0.18, 1.0, pow(furK, 0.7)) * (0.86 + 0.28 * fuHash(cell + 5.0)) * (0.68 + 0.5 * tuft);
}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= furS;')
        .replace('#include <opaque_fragment>', VELVET_CHUNK.replace('velvet > 0.0', 'true').replace(/velvet\)/, '1.0)') + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'plush-shell-v1';
    return m;
  }
  // a normal averaged over every face that meets at a point, so the plush can round the corners (see furShellMat)
  function smoothNormals(g){
    if (g.attributes.furN) return;
    const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), out = new Float32Array(p.count*3);
    const key = i => Math.round(p.getX(i)*50) + ',' + Math.round(p.getY(i)*50) + ',' + Math.round(p.getZ(i)*50);
    for (let i = 0; i < p.count; i++){ const k = key(i), a = sum.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); sum.set(k, a); }
    for (let i = 0; i < p.count; i++){ const a = sum.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; out[3*i] = a[0]/l; out[3*i + 1] = a[1]/l; out[3*i + 2] = a[2]/l; }
    g.setAttribute('furN', new THREE.Float32BufferAttribute(out, 3));
  }
  const furHosts = [];
  {
    const matKey = new Map(Object.entries(mats).map(([k, m]) => [m, k])), hosts = [];
    gltf.scene.traverse(o => { if (o.isMesh && GEO_PARTS.has(matKey.get(o.material))) hosts.push(o); });
    const addShells = (o, list, out) => list.forEach(sm => {
      const s = new THREE.Mesh(o.geometry, sm);
      s.visible = false; s.castShadow = s.receiveShadow = false; s.userData.pass = true; s.userData.shell = true; s.raycast = () => {};
      o.add(s); out.push(s);
    });
    for (const o of hosts){
      const z = matKey.get(o.material);
      furHosts.push({o, z});
      shellMats[z] = shellMats[z] || Array.from({length:SHELLS}, (_, i) => shellMat(i));
      pileMats[z] = pileMats[z] || Array.from({length:PILE}, (_, i) => pileMat(i));
      smoothNormals(o.geometry);
      furMats[z] = furMats[z] || Array.from({length:FUR_SH}, (_, i) => furShellMat(i));
      addShells(o, shellMats[z], shellMeshes[z] = shellMeshes[z] || []);
      addShells(o, pileMats[z], pileMeshes[z] = pileMeshes[z] || []);
      addShells(o, furMats[z].slice(0, FUR_SH), furMeshes[z] = furMeshes[z] || []);
    }
  }

  /* long grass: real blades, one instance each, rooted all over the case and built the first time "Pasto" is chosen.
     A blade grows out of the surface (and up, on the sides), then folds over toward the ground along a circular arc:
     a little on top, a lot where it hangs off the sides. Lengths, widths, greens and a few dry blades vary blade by
     blade. Before it is placed, its path is checked against everything else on the instrument and cut short where it
     would run into a key, a knob or the panel, so the playable parts stay clear. */
  // on trial: a short, dense lawn instead of long grass (the brief asks for turf, not tall vegetation)
  const BLADE_LEN = {cheeks:[1.2, 2.6], rail:[1, 2.2], body:[1.2, 2.6], trim:[.9, 1.8], panelCase:[1, 2.1], nameboard:[.4, .9]};
  const BLADE_DENS = 14, BLADE_MAX = 170000;   // blades per cm², and in all
  let bladesBuilt = false;
  // the ladybirds on the lawn (see buildBugs): each one, and how tall the grass stands on each flat top
  const bugs = [], canopy = {}, bugRay = new THREE.Raycaster(), bT = [0, 1, 2, 3].map(() => new THREE.Vector3());
  let bugsAt = 0;
  function bladeGeometry(){
    const SEG = 7, pos = [], uv = [], nrm = [], idx = [];
    for (let i = 0; i < SEG; i++){ const s = i/SEG, w = .5*(1 - Math.pow(s, 2.6)); pos.push(-w, s, 0, w, s, 0); uv.push(0, s, 1, s); nrm.push(0, 0, 1, 0, 0, 1); }
    pos.push(0, 1, 0); uv.push(.5, 1); nrm.push(0, 0, 1);
    for (let i = 0; i < SEG - 1; i++){ const a = 2*i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    idx.push(2*SEG - 2, 2*SEG - 1, 2*SEG);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }
  function bladeMat(){
    // a waxy blade: some gloss, dark and shaded at the root, lighter and a touch yellow toward the tip, rounded across
    const m = new THREE.MeshStandardMaterial({roughness:.48, side:THREE.DoubleSide});
    m.onBeforeCompile = sh => {
      sh.uniforms.windT = windT;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float bend;\nuniform float windT;\nvarying float vBl;')
        .replace('#include <beginnormal_vertex>', `// wind: gusts roll across the instrument and fade, a light breeze stays between them, and every blade
// flutters on its own beat. It flexes the blade across its face, by how much that face meets the wind,
// and long blades give more than short ones.
vec3 blP = instanceMatrix[3].xyz, blZ = normalize(instanceMatrix[2].xyz);
float blL = length(instanceMatrix[1].xyz);
float gust = 0.5 + 0.5 * sin(dot(blP.xz, vec2(0.11, 0.05)) - windT * 1.1);
gust *= gust * (0.65 + 0.35 * sin(dot(blP.xz, vec2(-0.03, 0.07)) - windT * 0.37));
float flut = sin(windT * (2.4 + 1.8 * fract(blP.x * 7.13 + blP.z * 3.71)) + blP.x * 1.7 + blP.z * 2.3);
float push = dot(blZ, vec3(0.83, -0.12, -0.55));
float blB = bend + (push * (0.1 + 0.5 * gust) + flut * (0.04 + 0.07 * gust)) * clamp(blL / 4.0, 0.3, 1.4);
float blS = position.y, blA = blB * blS;
vec3 objectNormal = normalize(vec3((uv.x - 0.5) * 0.9, -sin(blA), cos(blA)));`)
        .replace('#include <begin_vertex>', `vec2 blYZ = abs(blB) < 1e-3 ? vec2(blS, 0.5 * blB * blS * blS) : vec2(sin(blA), 1.0 - cos(blA)) / blB;
vec3 transformed = vec3(position.x, blYZ); vBl = blS;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vBl;')
        .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb *= mix(0.2, 1.0, smoothstep(0.0, 0.65, vBl));
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.1, 0.62), smoothstep(0.7, 1.0, vBl) * 0.5);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.06 * vBl;');
    };
    m.customProgramCacheKey = () => 'grass-blade-v2';
    return m;
  }
  /* which 0.45 cm cells of space the blades must stay out of: everything on the instrument (from its triangles),
     plus room to play and to read: a column above every key, knob, rocker and wheel, and a band in front of the panel */
  function occupancy(V){
    gltf.scene.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(gltf.scene).expandByScalar(10), mn = bb.min;
    const nx = Math.ceil((bb.max.x - mn.x)/V), ny = Math.ceil((bb.max.y - mn.y)/V), nz = Math.ceil((bb.max.z - mn.z)/V);
    const grid = new Uint8Array(nx*ny*nz), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
    const cell = (x, y, z) => {
      const i = Math.floor((x - mn.x)/V), j = Math.floor((y - mn.y)/V), k = Math.floor((z - mn.z)/V);
      return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k*ny + j)*nx + i;
    };
    const played = new Set(partMeshes), up = new THREE.Vector3(0, 1, 0);
    gltf.scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.shell) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count, M = o.matrixWorld;
      // kept clear: how far, and which way (straight up over the playable parts, out of the face of the panel)
      const face = o.material === mats.panel || legendMats.includes(o.material);
      const reach = played.has(o) ? 3.5 : face ? 2.5 : 0;
      for (let t = 0; t + 2 < n; t += 3){
        a.fromBufferAttribute(pos, idx ? idx.getX(t) : t).applyMatrix4(M);
        b.fromBufferAttribute(pos, idx ? idx.getX(t + 1) : t + 1).applyMatrix4(M);
        c.fromBufferAttribute(pos, idx ? idx.getX(t + 2) : t + 2).applyMatrix4(M);
        if (face) d.copy(b).sub(a).cross(T0.copy(c).sub(a)).normalize(); else d.copy(up);
        const L = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)), k = Math.max(1, Math.ceil(L/(V*.6)));
        for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++){
          const u = i/k, w = j/k, x = a.x + (b.x - a.x)*u + (c.x - a.x)*w, y = a.y + (b.y - a.y)*u + (c.y - a.y)*w, z = a.z + (b.z - a.z)*u + (c.z - a.z)*w;
          for (let s = 0; s <= reach + 1e-6; s += V*.8){ const q = cell(x + d.x*s, y + d.y*s, z + d.z*s); if (q >= 0) grid[q] = 1; }
        }
      }
    });
    return (p) => { const q = cell(p.x, p.y, p.z); return q >= 0 && grid[q] === 1; };
  }
  const T0 = new THREE.Vector3();
  function buildBlades(){
    if (bladesBuilt || !furHosts.length) return;
    bladesBuilt = true;
    const hit = occ(), rnd = rng(4242), base = bladeGeometry();
    const up = new THREE.Vector3(0, 1, 0), down = new THREE.Vector3(0, -1, 0);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), na = new THREE.Vector3(), nb = new THREE.Vector3(), nc = new THREE.Vector3();
    const P = new THREE.Vector3(), N = new THREE.Vector3(), G = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Vector3(), T = new THREE.Vector3();
    const Mw = new THREE.Matrix4(), Ml = new THREE.Matrix4(), col = new THREE.Color();
    const hosts = furHosts.filter(h => BLADE_LEN[h.z]).map(h => {
      // triangles that face sideways or up, weighted by area, in world space
      const {o} = h, g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, idx = g.index, n = idx ? idx.count : pos.count;
      const M = o.matrixWorld, NM = new THREE.Matrix3().getNormalMatrix(M), tri = [], cum = []; let area = 0;
      for (let t = 0; t + 2 < n; t += 3){
        const ia = idx ? idx.getX(t) : t, ib = idx ? idx.getX(t + 1) : t + 1, ic = idx ? idx.getX(t + 2) : t + 2;
        a.fromBufferAttribute(pos, ia).applyMatrix4(M); b.fromBufferAttribute(pos, ib).applyMatrix4(M); c.fromBufferAttribute(pos, ic).applyMatrix4(M);
        na.fromBufferAttribute(nor, ia).add(nb.fromBufferAttribute(nor, ib)).add(nc.fromBufferAttribute(nor, ic)).applyMatrix3(NM).normalize();
        if (na.y < -.4) continue;
        const ar = b.clone().sub(a).cross(c.clone().sub(a)).length()/2; if (ar < 1e-6) continue;
        area += ar; cum.push(area); tri.push([a.clone(), b.clone(), c.clone(), na.clone()]);
      }
      return {...h, tri, cum, area};
    });
    const total = hosts.reduce((s, h) => s + h.area, 0), dens = Math.min(BLADE_DENS, BLADE_MAX/Math.max(1, total));
    for (const h of hosts){
      const want = Math.round(h.area*dens); if (!want) continue;
      const [lo, hi] = BLADE_LEN[h.z], inv = h.o.matrixWorld.clone().invert();
      const geo = base.clone(), bends = new Float32Array(want);
      const mesh = new THREE.InstancedMesh(geo, bladeMats[h.z] = bladeMats[h.z] || bladeMat(), want);
      let count = 0;
      for (let tries = 0; tries < want*1.4 && count < want; tries++){
        // a random point on a random triangle
        const r = rnd()*h.area; let l = 0, u = h.cum.length - 1;
        while (l < u){ const m = (l + u) >> 1; if (h.cum[m] < r) l = m + 1; else u = m; }
        const [ta, tb, tc, tn] = h.tri[l]; let s1 = rnd(), s2 = rnd(); if (s1 + s2 > 1){ s1 = 1 - s1; s2 = 1 - s2; }
        P.copy(ta).addScaledVector(T.copy(tb).sub(ta), s1).addScaledVector(T.copy(tc).sub(ta), s2); N.copy(tn);
        // growth: out of the surface, toward the light on the sides, a little scatter
        const top = N.y > .7;
        G.copy(N).addScaledVector(up, top ? 0 : .45).add(T.set(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.5)).normalize();
        if (G.dot(N) < .25) G.addScaledVector(N, .5).normalize();
        let L = lo + (hi - lo)*Math.pow(rnd(), .8); if (rnd() < .06) L *= 1.25;
        // it folds toward the ground; with nothing to pull it (on top) it flops any way
        Z.copy(down).addScaledVector(G, -down.dot(G));
        if (Z.length() < .3) Z.set(rnd() - .5, rnd() - .5, rnd() - .5).addScaledVector(G, -1).cross(G);
        Z.normalize().applyAxisAngle(G, (rnd() - .5)*1.2);
        X.crossVectors(G, Z).normalize(); Z.crossVectors(X, G).normalize();
        let B = (top ? .1 + .6*Math.pow(rnd(), 1.4) : .5 + .7*rnd())*Math.min(1.35, Math.max(.45, L/3.6));
        // cut it short where its path runs into anything else (past its own root)
        for (let s = .2; s <= 1.001; s += .1){
          const th = B*s, y = B < 1e-3 ? s : Math.sin(th)/B, zz = B < 1e-3 ? .5*B*s*s : (1 - Math.cos(th))/B;
          T.copy(P).addScaledVector(G, y*L).addScaledVector(Z, zz*L);
          if (s*L > .75 && hit(T)){ const k = s - .1; L *= k; B *= k; break; }
        }
        if (L < .45) continue;
        const w = .1 + .1*rnd();
        Mw.makeBasis(X.clone().multiplyScalar(w), G.clone().multiplyScalar(L), Z.clone().multiplyScalar(L)).setPosition(P.addScaledVector(N, -.05));
        mesh.setMatrixAt(count, Ml.multiplyMatrices(inv, Mw));
        // greens that differ blade by blade, and about one in ten dry and straw-colored
        const v = .78 + .4*rnd();
        if (rnd() < .09) col.setRGB(1.35*v, 1.15*v, .5*v); else col.setRGB((.85 + .25*rnd())*v, v, (.8 + .3*rnd())*v);
        mesh.setColorAt(count, col);
        // how tall the lawn stands on the flat tops, where the ladybirds walk (see buildBugs)
        if (top){ const y1 = B < 1e-3 ? 1 : Math.sin(B)/B, z1 = B < 1e-3 ? .5*B : (1 - Math.cos(B))/B; (canopy[h.o.uuid] = canopy[h.o.uuid] || []).push(L*(y1*G.dot(N) + z1*Z.dot(N))); }
        bends[count++] = B;
      }
      mesh.count = count;
      geo.setAttribute('bend', new THREE.InstancedBufferAttribute(bends, 1));
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.visible = false;
      mesh.userData.pass = true; mesh.userData.shell = true; mesh.raycast = () => {};
      h.o.add(mesh); shellMeshes[h.z].push(mesh);
      if (!shellMats[h.z].includes(bladeMats[h.z])) shellMats[h.z].push(bladeMats[h.z]);
    }
    if (!bugs.length) buildBugs();
  }
  // which cells the grass and the fur must stay out of, worked out once
  let occHit = null;
  const occ = () => occHit || (occHit = occupancy(.45));

  // the plush needs nothing built: its shells are there from the start; this only starts its slow breathing
  let furBuilt = false;
  function buildFur(){ furBuilt = true; }

  /* Two seven-spot ladybirds out on the lawn, life size (about 7 mm): one on the name board, one along the top of
     the right cheek. Each wanders over the tops of the grass on its own: it walks, veers, stops to feel about with
     its antennae, swings away where its ground ends, and now and then lifts its wing cases and unfolds its wings as
     if about to take off, then tucks them away again. Its body follows the lie of the surface and rides the sway of
     the grass in the wind. */
  const BUG_V = [
    {host:'name_board', at:.63, red:'#c8170e', spot:1, size:.82, seed:11},
    {host:'cheek_R', at:.56, red:'#d0260f', spot:.9, size:.78, seed:29},
  ];
  function bugModel(v){
    const black = new THREE.MeshPhysicalMaterial({color:'#070708', roughness:.28, clearcoat:.8, clearcoatRoughness:.12});
    const legM = new THREE.MeshPhysicalMaterial({color:'#0c0a09', roughness:.45, clearcoat:.3});
    const tarM = new THREE.MeshStandardMaterial({color:'#2b1d13', roughness:.6});
    const eyeM = new THREE.MeshPhysicalMaterial({color:'#050505', roughness:.06, clearcoat:1, clearcoatRoughness:.02});
    // a black plate with cream marks where cond holds (p: the part's own unit coordinates)
    const marked = cond => {
      const m = new THREE.MeshPhysicalMaterial({color:'#070708', roughness:.26, clearcoat:.85, clearcoatRoughness:.1});
      m.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMk = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMk;')
          .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 p = vMk; float k = clamp(${cond}, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.8, 0.7), k); }`);
      };
      m.customProgramCacheKey = () => 'ladybird-mark-' + cond;
      return m;
    };
    // the wing cases: glossy lacquer red, deeper toward the rim, finely pitted, with the seven black spots (each a
    // touch irregular) and the seam between the two cases
    const shell = new THREE.MeshPhysicalMaterial({color:v.red, roughness:.2, clearcoat:1, clearcoatRoughness:.04, side:THREE.DoubleSide, envMapIntensity:1.15});
    shell.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSp;
float bHash(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float bSpot(vec3 p, vec3 c, float r){
  vec3 n = normalize(c); float a = acos(clamp(dot(p, n), -1.0, 1.0));
  r *= ${v.spot.toFixed(3)} * (1.0 + 0.06 * sin(dot(p - n, vec3(9.0, 13.0, 7.0))));
  return 1.0 - smoothstep(r - 0.012, r + 0.008, a);
}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
vec3 sp = normalize(vSp), sx = vec3(abs(sp.x), sp.yz);
float k = bSpot(sp, vec3(0.0, 0.62, 0.78), 0.19);
k = max(k, bSpot(sx, vec3(0.42, 0.8, 0.42), 0.16));
k = max(k, bSpot(sx, vec3(0.7, 0.6, -0.1), 0.22));
k = max(k, bSpot(sx, vec3(0.32, 0.74, -0.58), 0.15));
k = max(k, (1.0 - smoothstep(0.006, 0.018, abs(sp.x))) * 0.85 * (1.0 - step(0.6, sp.z)));
diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.0, 0.7, sp.y));
diffuseColor.rgb *= 0.93 + 0.14 * bHash(floor(vSp * 90.0));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012), k);
diffuseColor.rgb *= mix(1.0, 0.4, 1.0 - smoothstep(-0.02, 0.07, vSp.y));`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.1 * bHash(floor(vSp * 140.0)), 0.0, 1.0);');
    };
    shell.customProgramCacheKey = () => 'ladybird-shell-' + v.spot;
    const U = new THREE.Vector3(0, 1, 0), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const blob = (m, s, p, seg = 20) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg*.6)), m); o.scale.set(...s); o.position.set(...p); return o; };
    const tube = (a, b, r, m) => {
      const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r*.8, r, d.length(), 7), m);
      o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(U, d.normalize()); return o;
    };
    // body, in cm: x right, y up off the grass, z forward
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(blob(black, [.27, .08, .33], [0, .1, -.07]));
    // the plate behind the head: narrower in front, with the cream marks at its front corners
    const pg = new THREE.SphereGeometry(1, 28, 16), pp = pg.attributes.position;
    for (let i = 0; i < pp.count; i++) pp.setX(i, pp.getX(i)*(1 - .16*pp.getZ(i)));
    pg.computeVertexNormals();
    const pron = new THREE.Mesh(pg, marked('smoothstep(0.44, 0.52, abs(p.x)) * smoothstep(-0.3, -0.15, p.z) * smoothstep(-0.2, 0.0, p.y)'));
    pron.scale.set(.21, .095, .115); pron.position.set(0, .105, .29); body.add(pron);
    // the head, tucked under it, with two pale marks by the eyes, and the eyes themselves
    body.add(Object.assign(blob(marked('(1.0 - smoothstep(0.14, 0.2, length(vec2(abs(p.x) - 0.42, p.y - 0.48)))) * step(0.0, p.z)'), [.1, .07, .07], [0, .075, .395]), {}));
    for (const sd of [-1, 1]) body.add(blob(eyeM, [.032, .03, .03], [sd*.072, .088, .425], 12));
    // the wing cases: two halves of a dome with a slight lip at the rim, hinged at the front
    const prof = [new THREE.Vector2(.86, -.05), new THREE.Vector2(.99, -.02), new THREE.Vector2(1.03, .04)];
    for (let i = 1; i <= 16; i++){ const a = Math.PI/2*(1 - i/16); prof.push(new THREE.Vector2(Math.sin(a)*.99, .06 + .94*Math.cos(a))); }
    const hinges = [], wings = [], legs = [], ants = [];
    for (const sd of [-1, 1]){
      const hg = new THREE.Group(); hg.position.set(0, .2265, .2271);
      const half = new THREE.Mesh(new THREE.LatheGeometry(prof, 22, sd > 0 ? 0 : Math.PI, Math.PI), shell);
      half.scale.set(.3, .23, .37); half.position.set(0, -.1265, -.3071);
      hg.add(half); hg.userData.sd = sd; body.add(hg); hinges.push(hg);
    }
    // the wings, folded away under the cases until it opens them: smoky membranes with dark veins
    const wc = document.createElement('canvas'); wc.width = 64; wc.height = 160;
    { const x = wc.getContext('2d');
      x.fillStyle = 'rgba(206,176,128,.42)'; x.beginPath(); x.moveTo(30, 158); x.bezierCurveTo(62, 128, 62, 40, 36, 2); x.bezierCurveTo(14, 10, 2, 70, 6, 130); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(66,42,24,.85)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(34, 156); x.bezierCurveTo(58, 118, 56, 48, 38, 4); x.stroke();
      x.lineWidth = 1.1; [[30, 148, 20, 70, 22, 10], [28, 138, 12, 90, 12, 40], [36, 118, 44, 70, 40, 18]].forEach(([a, b, c, d, e, f]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c, d, e, f); x.stroke(); }); }
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
    const wm = new THREE.MeshStandardMaterial({map:wt, transparent:true, depthWrite:false, side:THREE.DoubleSide, roughness:.35});
    const wgeo = new THREE.PlaneGeometry(.3, .78); wgeo.translate(0, .39, 0);
    for (const sd of [-1, 1]){
      const hg = new THREE.Group(), flap = new THREE.Group(), spread = new THREE.Group(), m = new THREE.Mesh(wgeo, wm);
      hg.position.set(sd*.06, .2, .12); m.rotation.x = -Math.PI/2;
      spread.add(m); flap.add(spread); hg.add(flap); body.add(hg);
      hg.visible = false; wings.push({hg, flap, spread, sd});
    }
    for (const sd of [-1, 1]){
      // antennae: short, in two segments, clubbed
      const an = new THREE.Group(); an.position.set(sd*.04, .1, .45);
      const a1 = V3(sd*.03, .03, .08), a2 = V3(sd*.065, .05, .15);
      an.add(tube(V3(0, 0, 0), a1, .009, legM), tube(a1, a2, .007, legM), blob(legM, [.018, .018, .03], a2.toArray(), 8));
      an.userData.sd = sd; body.add(an); ants.push(an);
      // legs: femur, tibia and a brown foot, out from under the body
      [[.17, .08], [.03, 0], [-.12, -.09]].forEach(([z, dz], j) => {
        const lg = new THREE.Group(); lg.position.set(sd*.085, .06, z);
        const knee = V3(sd*.12, .05, dz*.6), ankle = V3(sd*.17, -.04, dz*1.1), foot = V3(sd*.2, -.07, dz*1.35);
        lg.add(tube(V3(0, 0, 0), knee, .017, legM), tube(knee, ankle, .011, legM), tube(ankle, foot, .007, tarM));
        lg.userData.ph = ((j + (sd > 0 ? 1 : 0)) % 2)*Math.PI; lg.userData.sd = sd;   // tripods: front and back on one side with the middle on the other
        body.add(lg); legs.push(lg);
      });
    }
    // a soft shadow under it on the grass
    const sc = document.createElement('canvas'); sc.width = sc.height = 64;
    { const x = sc.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.55, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc), transparent:true, depthWrite:false}));
    shadow.rotation.x = -Math.PI/2; shadow.position.set(0, -.01, 0); g.add(shadow);
    g.traverse(o => { if (o.isMesh){ o.castShadow = false; o.receiveShadow = o !== shadow; o.raycast = () => {}; o.userData.pass = true; } });
    g.userData.pass = true;
    return {g, body, hinges, wings, legs, ants};
  }
  // where a ladybird can stand: on top of its own part (a face turned up), inside its edges; P and N get the point and the face's normal
  function bugGround(b, x, z, P, N){
    const {bb} = b, m = .35;
    if (x < bb.min.x + m || x > bb.max.x - m || z < bb.min.z + m || z > bb.max.z - m) return false;
    bugRay.set(bT[0].set(x, bb.max.y + 2, z), bT[1].set(0, -1, 0)); bugRay.far = bb.max.y - bb.min.y + 4;
    const h = bugRay.intersectObject(b.o, false)[0];
    if (!h || !h.face) return false;
    bT[2].copy(h.face.normal).transformDirection(b.o.matrixWorld);
    if (bT[2].y < .75) return false;
    if (P) P.copy(h.point); if (N) N.copy(bT[2]);
    return true;
  }
  function buildBugs(){
    BUG_V.forEach((v, n) => {
      const h = furHosts.find(f => f.o.name === v.host) || furHosts[n]; if (!h) return;
      const o = h.o; o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      // it rides just into the grass tops: a little under how tall the lawn stands on that part
      const hs = (canopy[o.uuid] || []).sort((a, c) => a - c), ch = Math.max(.25, .85*(hs[Math.floor(hs.length*.6)] || .5));
      const b = {...bugModel(v), v, o, bb, ch, rnd:rng(v.seed), pos:new THREE.Vector3(), P:new THREE.Vector3(), N:new THREE.Vector3(0, 1, 0), Ns:new THREE.Vector3(0, 1, 0),
        F:new THREE.Vector3(), X:new THREE.Vector3(), th:0, sp:0, cruise:.9, turn:0, avoid:0, mode:'walk', t:3 + 2*n, e:0, gait:0, flap:0};
      // it starts partway along its part, in the middle across, heading along it
      const long = bb.max.x - bb.min.x > bb.max.z - bb.min.z;
      b.pos.set(long ? THREE.MathUtils.lerp(bb.min.x, bb.max.x, v.at) : (bb.min.x + bb.max.x)/2, 0, long ? (bb.min.z + bb.max.z)/2 : THREE.MathUtils.lerp(bb.min.z, bb.max.z, v.at));
      b.th = long ? (n % 2 ? 1 : -1)*Math.PI/2 : Math.PI;
      bugGround(b, b.pos.x, b.pos.z, b.P, b.N); b.Ns.copy(b.N);
      b.g.matrixAutoUpdate = false; b.g.visible = grassOn; scene.add(b.g);
      bugs.push(b); poseBug(b, 0, 0);
    });
  }
  function stepBugs(now){
    const dt = bugsAt ? (now - bugsAt)/1000 : 0; bugsAt = now;
    bugs.forEach(b => poseBug(b, dt, now/1000));
  }
  const bEase = x => x*x*(3 - 2*x);
  // its behaviour, stepped in short slices so a slow frame never makes it skip or lag behind the clock
  function bugSim(b, dt){
    const r = b.rnd, look = (a, d) => bugGround(b, b.pos.x + Math.sin(a)*d, b.pos.z + Math.cos(a)*d);
    {
      b.t -= dt;
      if (b.mode === 'walk'){
        // a wandering course: the turn drifts, eases off, and swings hard away where the ground ends ahead
        b.turn += (r() - .5)*7*dt; b.turn *= Math.exp(-1.2*dt); b.turn = Math.max(-1.4, Math.min(1.4, b.turn));
        let target = b.cruise;
        if (!look(b.th, .55)){
          if (!b.avoid) b.avoid = look(b.th + .9, .55) ? 1 : look(b.th - .9, .55) ? -1 : (r() < .5 ? 1 : -1);
          b.turn = b.avoid*2.6; target = look(b.th, .3) ? .2 : 0;
        } else b.avoid = 0;
        b.th += b.turn*dt;
        b.sp += (target - b.sp)*Math.min(1, dt*5);
        const nx = b.pos.x + Math.sin(b.th)*b.sp*dt, nz = b.pos.z + Math.cos(b.th)*b.sp*dt;
        if (bugGround(b, nx, nz)) b.pos.set(nx, 0, nz); else b.sp = 0;
        b.gait += (b.sp*dt/.07 + Math.abs(b.turn)*dt*.9)*Math.PI;
        if (b.t <= 0){ if (r() < .3){ b.mode = 'open'; b.t = 2.6; } else { b.mode = 'pause'; b.t = 1 + 2.5*r(); } }
      } else {
        b.sp += -b.sp*Math.min(1, dt*8); b.turn *= Math.exp(-6*dt);
        if (b.mode === 'open') b.flap += dt*Math.PI*2*9.5;
        if (b.t <= 0){
          if (b.mode === 'open'){ b.mode = 'pause'; b.t = .6 + r(); }
          else { b.mode = 'walk'; b.t = 2 + 4*r(); b.cruise = .7 + .5*r(); b.turn = (r() - .5)*3; }
        }
      }
    }
  }
  function poseBug(b, dt, t){
    for (let left = Math.min(dt, .5); left > 1e-6; left -= .05) bugSim(b, Math.min(left, .05));
    // wing cases up and out, wings unfolding and beating, then everything tucked away again (2.6 s)
    const e = b.mode === 'open' ? 2.6 - b.t : 9;
    const open = e < .45 ? bEase(e/.45) : e < 2.05 ? 1 : e < 2.6 ? 1 - bEase((e - 2.05)/.55) : 0;
    const out = e < .3 ? 0 : e < .75 ? bEase((e - .3)/.45) : e < 1.85 ? 1 : e < 2.2 ? 1 - bEase((e - 1.85)/.35) : 0;
    const beat = e > .75 && e < 1.85 ? Math.sin(b.flap) : 0;
    b.hinges.forEach(hg => { const sd = hg.userData.sd; hg.rotation.set(.5*open, -sd*.25*open, sd*.85*open); });
    b.wings.forEach(w => {
      w.hg.visible = out > .01;
      w.spread.rotation.y = -w.sd*(.15 + 1.05*out); w.spread.scale.setScalar(.45 + .55*out);
      w.flap.rotation.z = w.sd*out*(.35 + .65*beat);
    });
    // legs step in tripods while it moves; antennae sweep as it walks and feel about when it stops
    const mv = b.mode === 'walk' ? Math.min(1, b.sp/.3 + Math.abs(b.turn)*.3) : 0;
    b.legs.forEach(l => {
      const ph = b.gait + l.userData.ph, sd = l.userData.sd;
      l.rotation.y = mv*.4*Math.sin(ph); l.rotation.z = mv*.18*Math.max(0, Math.cos(ph))*sd;
    });
    const busy = b.mode === 'walk' ? .5 : 1;
    b.ants.forEach((an, j) => {
      const sd = an.userData.sd, s = b.v.seed + j*2.3;
      an.rotation.x = reduced ? 0 : -.1 + busy*(.22*Math.sin(t*2.3 + s) + .1*Math.sin(t*7.3 + s*1.7));
      an.rotation.y = reduced ? 0 : sd*(.12 + busy*.22*Math.sin(t*1.6 + s*2.6));
    });
    // stand it on its ground: the surface's lie (eased, so edges between faces don't jolt it), its heading, a slight
    // rock from the uneven grass tops, the grass sway in the wind, and a lift on its legs when it opens up
    bugGround(b, b.pos.x, b.pos.z, b.P, b.N);
    b.Ns.lerp(b.N, dt > 0 ? Math.min(1, dt*6) : 1).normalize();
    const F = b.F.set(Math.sin(b.th), 0, Math.cos(b.th)), X = b.X;
    X.crossVectors(b.Ns, F).normalize();
    const N = bT[3].copy(b.Ns).addScaledVector(X, .05*Math.sin(b.gait*.5)*mv).addScaledVector(F, -.04*open + .03*Math.sin(b.gait*.31 + 1)*mv).normalize();
    F.addScaledVector(N, -F.dot(N)).normalize(); X.crossVectors(N, F);
    const wt = windT.value, px = b.pos.x, pz = b.pos.z;
    let gust = .5 + .5*Math.sin(px*.11 + pz*.05 - wt*1.1); gust *= gust*(.65 + .35*Math.sin(-px*.03 + pz*.07 - wt*.37));
    const sway = .05*gust*(1 + .4*Math.sin(wt*2.7 + b.v.seed));
    b.P.addScaledVector(N, b.ch + .03*open + .004*Math.sin(b.gait*2)*mv); b.P.x += .83*sway; b.P.z -= .55*sway;
    b.g.matrix.makeBasis(X, N, F).scale(bT[0].setScalar(b.v.size)).setPosition(b.P); b.g.matrixWorldNeedsUpdate = true;
  }
  let pivotRest = null, cableRaf = 0;
  function setAngle(d){
    panelGroup.rotation.x = d*Math.PI/180;
    panelGroup.updateWorldMatrix(true, false);
    if (!pivotRest) pivotRest = panelGroup.matrixWorld.clone();
    // maps a point on the tilted panel back to where it sat at the opening angle
    patU.pivot.value.copy(pivotRest).multiply(panelGroup.matrixWorld.clone().invert());
    if (followCable && !cableRaf) cableRaf = requestAnimationFrame(() => { cableRaf = 0; followCable(); dirty = true; });
    dirty = true;
  }
  setAngle(+els.angle.value);
  // playable parts carry the printed pattern from where they rest (and where the panel opened), so it moves with them
  gltf.scene.updateMatrixWorld(true);
  for (const m of partMeshes){
    if (!m.material.userData.patOn) continue;
    const g = m.geometry, n = g.attributes.position.count, P = new Float32Array(n*3), N = new Float32Array(n*3);
    const nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld), v = new THREE.Vector3();
    for (let i = 0; i < n; i++){
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m.matrixWorld).toArray(P, 3*i);
      v.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(nm).normalize().toArray(N, 3*i);
    }
    g.setAttribute('patRestP', new THREE.BufferAttribute(P, 3));
    g.setAttribute('patRestN', new THREE.BufferAttribute(N, 3));
    g.setAttribute('patPivot', new THREE.Float32BufferAttribute(new Float32Array(n).fill(2), 1));
  }

  /* moving the parts: a small spring per part, stepped at a fixed rate so it never blows up on a slow frame.
     Keys bottom out on the keybed and bounce a hair on the way back; rockers snap against their stops. */
  // aim: a pressed key is pushed past the keybed, so it lands on it fast and stops dead instead of easing in
  const SPRING = {
    key:   {k:2600, z:.8,  lo:0, hi:1, bounce:0,   aim:1.3},
    keyUp: {k:1100, z:.55, lo:0, hi:1, bounce:.22},
    knob:  {k:420,  z:.95},
    rocker:{k:2400, z:.45, lo:0, hi:1, bounce:.25},
    wheel: {k:320,  z:.6, lo:-.6, hi:.6, bounce:.2}   // the wheels hit their slot ends
  };
  const active = new Set();
  function nudge(p){ active.add(p); dirty = true; }
  let partT = 0;
  function stepParts(now){
    if (!active.size){ partT = now; return; }
    let left = Math.min(.05, (now - partT)/1000); partT = now;
    const h = 1/240;
    while (left > 1e-6){
      const dt = Math.min(h, left); left -= dt;
      for (const p of active){
        const S = SPRING[p.kind === 'key' && p.target === 0 ? 'keyUp' : p.kind], c = 2*Math.sqrt(S.k)*S.z;
        p.vel += ((p.target*(S.aim || 1) - p.v)*S.k - p.vel*c)*dt; p.v += p.vel*dt;
        if (S.hi !== undefined && p.v > S.hi){ p.v = S.hi; p.vel = -p.vel*S.bounce; }
        if (S.lo !== undefined && p.v < S.lo){ p.v = S.lo; p.vel = -p.vel*S.bounce; }
      }
    }
    for (const p of active){
      // resting on a stop counts as arrived, even while the spring still pushes into it
      const S = SPRING[p.kind], stop = (S.hi !== undefined && p.v >= S.hi && p.target >= S.hi) || (S.lo !== undefined && p.v <= S.lo && p.target <= S.lo);
      if ((stop || Math.abs(p.target - p.v) < 1e-4) && Math.abs(p.vel) < 1e-3){ p.v = p.target; p.vel = 0; active.delete(p); }
      p.apply(p.v);
      if (p.onMove) p.onMove(p.v);   // the sound follows the part as it moves, so a knob sweeps and the pitch wheel wobbles back
    }
    dirty = true;
  }

  /* render loop */
  function resize(){
    const r = vp.getBoundingClientRect(); if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false); camera.aspect = r.width/r.height; fitFov(); camera.updateProjectionMatrix(); dirty = true;
  }
  new ResizeObserver(resize).observe(vp); resize();
  // opening flight: a 3/4 turn that comes down from high above and settles on the front view.
  // Runs on spherical coordinates around the front view's target so it stays inside the orbit limits: the whole turn
  // in the studio; in golden hour and at night, whose rooms are only built in front of the instrument, a shorter
  // swing in from the side and from not as high up.
  let intro = null;
  function startIntro(){
    const t1 = new THREE.Vector3(...VIEWS.frente.t), rel = new THREE.Vector3(...VIEWS.frente.p).sub(t1);
    const R1 = rel.length(), az1 = Math.atan2(rel.x, rel.z), el1 = Math.asin(rel.y / R1);
    if (reduced){ camera.position.copy(t1).add(rel); controls.target.copy(t1); dirty = true; return; }
    // the studio (free orbit) swings a bit under half a turn in 3.6 s; the rooms keep their short swing at 4.6 s
    const free = controls.minAzimuthAngle === -Infinity;
    const az0 = Math.max(controls.minAzimuthAngle, az1 - Math.PI*.8), el0 = Math.min(1.08, Math.PI/2 - controls.minPolarAngle - .02);
    intro = {st: Math.max(performance.now() + 200, INTRO.at), dur: free ? 3600 : 4600, t1, R0: Math.min(controls.maxDistance - 4, R1*1.6), R1, az0, az1, el0, el1};
    stepIntro(intro.st);
  }
  function stepIntro(now){
    const I = intro, k = Math.min(1, Math.max(0, (now - I.st)/I.dur));
    const e = k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3)/2;   // ease in-out
    const R = I.R0 + (I.R1 - I.R0)*e, az = I.az0 + (I.az1 - I.az0)*e, el = I.el0 + (I.el1 - I.el0)*e;
    camera.position.set(I.t1.x + R*Math.cos(el)*Math.sin(az), I.t1.y + R*Math.sin(el), I.t1.z + R*Math.cos(el)*Math.cos(az));
    controls.target.copy(I.t1); fxDirty = true;
    if (k >= 1){ intro = null; landedAt = now; }
  }
  // touching the view during the flight hands control over right away
  controls.addEventListener('start', () => { intro = null; tween = null; });
  /* wheel, trackpad and pinch zoom. OrbitControls moves a fixed step per wheel event, so a trackpad (dozens of
     tiny events per swipe) flies off and a pinch jumps. Here every event zooms in proportion to how far the
     fingers moved, eased over a few frames: in toward the point under the pointer, out around the pivot.
     Chrome/Firefox report a trackpad pinch as ctrl+wheel; Safari as gesture events. Touch screens keep
     OrbitControls' own pinch. */
  const zoomPt = new THREE.Vector3(), zoomPlane = new THREE.Plane(), zoomDir = new THREE.Vector3();
  const zoomRay = new THREE.Raycaster(), zoomNdc = new THREE.Vector2();
  let zoomPend = 0, gesturing = false, gScale = 1, touches = 0;
  function zoomFocus(ev){
    const r = renderer.domElement.getBoundingClientRect();
    zoomNdc.set(((ev.clientX - r.left)/r.width)*2 - 1, -((ev.clientY - r.top)/r.height)*2 + 1);
    zoomRay.setFromCamera(zoomNdc, camera);
    const h = zoomRay.intersectObject(synth, true).find(h => !h.object.userData.pass);
    if (h){ zoomPt.copy(h.point); return; }
    camera.getWorldDirection(zoomDir);
    zoomPlane.setFromNormalAndCoplanarPoint(zoomDir, controls.target);
    if (!zoomRay.ray.intersectPlane(zoomPlane, zoomPt)) zoomPt.copy(controls.target);
  }
  function queueZoom(ev, amount){
    if (!controls.enabled || !controls.enableZoom || !amount) return;
    intro = null; tween = null;
    if (amount < 0 && ev) zoomFocus(ev); else zoomPt.copy(controls.target);
    zoomPend = Math.max(-3, Math.min(3, zoomPend + amount));
  }
  function stepZoom(){
    if (!zoomPend) return;
    const step = reduced || Math.abs(zoomPend) < 1e-3 ? zoomPend : zoomPend*.3;
    zoomPend -= step;
    const d = camera.position.distanceTo(controls.target);
    const s = Math.min(controls.maxDistance, Math.max(controls.minDistance, d*Math.exp(step))) / d;
    if (Math.abs(s - 1) < 1e-6){ zoomPend = 0; return; }
    camera.position.sub(zoomPt).multiplyScalar(s).add(zoomPt);
    controls.target.sub(zoomPt).multiplyScalar(s).add(zoomPt);
    dirty = true;
  }
  {
    const cv = renderer.domElement, host = cv.parentElement;
    // caught on the way down, so OrbitControls' own wheel handler on the canvas never sees it
    host.addEventListener('wheel', e => {
      if (e.target !== cv) return;
      e.preventDefault(); e.stopPropagation();
      if (gesturing) return;
      const dy = Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1)));
      queueZoom(e, dy * (e.ctrlKey ? .012 : .0013));
    }, {capture: true, passive: false});
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touches++; });
    const lift = e => { if (e.pointerType === 'touch') touches = Math.max(0, touches - 1); };
    cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
    // Safari's trackpad pinch (on iPhone/iPad a finger is down, and OrbitControls already handles it)
    host.addEventListener('gesturestart', e => { e.preventDefault(); if (touches) return; gesturing = true; gScale = 1; });
    host.addEventListener('gesturechange', e => {
      e.preventDefault(); if (!gesturing) return;
      queueZoom(e, Math.log(gScale / e.scale)); gScale = e.scale;
    });
    host.addEventListener('gestureend', e => { e.preventDefault(); gesturing = false; });
  }
  function powerUp(){
    poweredUp = true;
    const p = powerPart; if (!p || ctl.sw.power) return;
    p.target = p.target ? 0 : 1; nudge(p); p.onToggle();
  }
  // warm: the shaders are ready (see warmUp at the end of init3D); until then nothing is drawn, under the title card
  let lastNow = performance.now(), warm = false;
  function loop(now){
    requestAnimationFrame(loop);
    if (!warm){ lastNow = now; return; }
    const dt = Math.min(.05, Math.max(0, (now - lastNow)/1000)); lastNow = now;
    if (intro) stepIntro(now);
    stepParts(now);
    stepMood(now, dt);
    // switch on, without a sound, once the presentation is over (the flight landed, or was cut short by a touch)
    if (!poweredUp && !intro && now > Math.max(INTRO.at + 350, landedAt + 300)) powerUp();
    if (lampLvl !== lampTo){   // the pilot lamp warms up with a slight flicker and goes out quickly
      lampLvl += (lampTo - lampLvl) * (lampTo > lampLvl ? Math.min(1, dt*5) : Math.min(1, dt*14));
      if (Math.abs(lampTo - lampLvl) < .02) lampLvl = lampTo;
      const warming = lampTo > 0 && lampLvl < lampTo*.85;
      mats.lamp.emissiveIntensity = lampLvl * lampGain * (warming ? .7 + .3*Math.random() : 1);
      dirty = true;
    }
    const shadowsStale = dirty;   // what follows moves only the camera or things that cast no shadow
    if (tween){
      const k = Math.min(1, (now - tween.st)/650), e = 1 - Math.pow(1-k, 3);
      camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e);
      if (k >= 1) tween = null; dirty = true;
    }
    stepZoom();
    // the confetti burst, until the last bit has landed
    if (confettiOn && confetti && confetti.live){ confetti.step(now); fxDirty = true; }
    // the grass keeps moving in the wind (about 30 frames a second, and not at all with reduced motion)
    if (((grassOn && bladesBuilt) || (furOn && furBuilt)) && !reduced && now - windAt > 32){ windAt = now; windT.value = now/1000; if (grassOn) stepBugs(now); fxDirty = true; }
    const moved = controls.update();
    // a lower resolution while the view moves (orbit, its easing out, a flight, a zoom); full again 250 ms after it stops
    if (moved || tween || zoomPend || intro) movedAt = now;
    const dpr = now - movedAt < 250 ? DPR_MOVE : DPR_FULL;
    if (dpr !== dprNow){ dprNow = dpr; renderer.getSize(sizeV); renderer.setPixelRatio(dpr); renderer.setSize(sizeV.x, sizeV.y, false); fxDirty = true; }
    if (moved || dirty || fxDirty){
      if (shadowsStale) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera); dirty = fxDirty = false;
    }
  }
  requestAnimationFrame(loop);
  function goView(k){
    const v = VIEWS[k]; if (!v) return; intro = null;
    const p1 = new THREE.Vector3(...v.p), t1 = new THREE.Vector3(...v.t);
    if (reduced){ camera.position.copy(p1); controls.target.copy(t1); dirty = true; return; }
    tween = {st: performance.now(), p0: camera.position.clone(), t0: controls.target.clone(), p1, t1};
  }

  /* picking */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  // the first solid thing under the pointer (decals, grass and labels let it through)
  function hit(ev, list = [synth]){
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left)/r.width)*2 - 1, -((ev.clientY - r.top)/r.height)*2 + 1);
    ray.setFromCamera(ndc, camera);
    for (const h of ray.intersectObjects(list, true)){ if (h.object.userData.pass) continue; return h.object; }
    return null;
  }
  const pick = ev => { const o = hit(ev); return (o && o.userData.zone) || null; };
  /* playing it: press keys (drag across them for a glissando), drag knobs to turn them (up or right turns
     clockwise), tap a rocker to flip it, drag a wheel to roll it (the pitch wheel springs back to the middle).
     Grabbing a control holds the camera still. On touch, a finger that slides off a key orbits instead, so the
     keyboard never traps the view. A tap still selects the part's color, as before. */
  const KNOB_RATE = .012, WHEEL_RATE = .012;   // radians per pixel of drag
  let down = null, hoverRaf = 0, grab = null;
  const cvs = renderer.domElement;
  const keyAt = e => { const o = hit(e, partMeshes); const p = o && o.userData.part; return p && p.kind === 'key' ? p : null; };
  function sound(p){ const v = ensureVoice(); if (v && p){ v.noteOn(p.midi); hushSong(); } }
  function pressKey(p, play = true){ if (p){ p.target = 1; nudge(p); if (play) sound(p); } }
  function releaseKey(p){ if (p){ p.target = 0; nudge(p); if (voice) voice.noteOff(p.midi); } }
  function endGrab(e, tap){
    if (!grab) return;
    const g = grab, p = g.part; grab = null;
    if (g.pending){
      // a quick tap on a key, before its touch had time to sound: play it short
      clearTimeout(g.pending);
      if (tap && g.key){ const k = g.key; sound(k); setTimeout(() => { if (voice) voice.noteOff(k.midi); }, 160); }
    }
    if (p.kind === 'key') releaseKey(g.key);
    if (p.kind === 'wheel' && p.spring){ p.target = 0; nudge(p); }
    if (voice) voice.wake();   // a touch only unlocks audio on release
    controls.enabled = true;
    try { cvs.releasePointerCapture(g.id); } catch {}
    cvs.style.cursor = '';
    if (tap && !g.moved && g.zone) selectZone(g.zone);
  }
  // capture phase: runs before the orbit controls' own listener, so a grab can keep the camera still
  cvs.addEventListener('pointerdown', e => {
    down = {x:e.clientX, y:e.clientY}; els.hoverTag.hidden = true;
    if (grab || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const o = hit(e), p = o && o.userData.part;
    if (!p) return;
    intro = null; tween = null;
    grab = {id:e.pointerId, part:p, x:e.clientX, y:e.clientY, moved:false, zone:o.userData.zone, v0:p.target, touch:e.pointerType === 'touch'};
    ensureVoice();
    // on touch a key waits a moment before it sounds: if the finger slides, it was the start of an orbit
    if (p.kind === 'key'){
      grab.key = p; pressKey(p, !grab.touch);
      if (grab.touch) grab.pending = setTimeout(() => { if (grab && grab.key === p){ grab.pending = 0; sound(p); } }, 70);
    }
    if (p.kind === 'rocker'){
      p.target = p.target ? 0 : 1; nudge(p); if (p.onToggle) p.onToggle();
      if (p === powerPart) poweredUp = true;
      if (p === powerPart && ctl.sw.power) SwitchSound.powerOn(); else SwitchSound.click();
    }
    // a key pressed with a finger lets the orbit controls see the touch too, in case it turns into a drag
    if (!(p.kind === 'key' && grab.touch)){ controls.enabled = false; try { cvs.setPointerCapture(e.pointerId); } catch {} }
    if (p.kind === 'knob' || p.kind === 'wheel') cvs.style.cursor = 'grabbing';
  }, true);
  cvs.addEventListener('pointermove', e => {
    if (grab && e.pointerId === grab.id){
      const p = grab.part, dx = e.clientX - grab.x, dy = e.clientY - grab.y;
      if (!grab.moved && Math.hypot(dx, dy) > 6) grab.moved = true;
      if (p.kind === 'key'){
        if (grab.touch && grab.moved){ endGrab(e, false); return; }
        const k = keyAt(e);
        // the new key goes down before the old one comes up, so a glissando plays legato
        if (k !== grab.key){ const old = grab.key; pressKey(k); releaseKey(old); grab.key = k; }
      } else if (p.kind === 'knob'){
        const raw = Math.min(p.max, Math.max(p.min, grab.v0 + (dx - dy)*KNOB_RATE));
        // rotary switches (RANGE, WAVEFORM) click from detent to detent
        p.target = p.steps ? p.steps.reduce((b, s) => Math.abs(s - raw) < Math.abs(b - raw) ? s : b) : raw;
        nudge(p);
      } else if (p.kind === 'wheel'){
        p.target = Math.min(p.max, Math.max(p.min, grab.v0 + dy*WHEEL_RATE)); nudge(p);
      }
      return;
    }
    if (e.buttons || e.pointerType === 'touch') return;
    cancelAnimationFrame(hoverRaf);
    hoverRaf = requestAnimationFrame(() => {
      const o = hit(e), z = o && o.userData.zone, p = o && o.userData.part, r = vp.getBoundingClientRect();
      cvs.style.cursor = p && (p.kind === 'knob' || p.kind === 'wheel') ? 'grab' : z ? 'pointer' : 'grab';
    });
  });
  cvs.addEventListener('pointerup', e => {
    if (grab && e.pointerId === grab.id){ endGrab(e, true); down = null; return; }
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6){ const z = pick(e); if (z) selectZone(z); }
    down = null;
  });
  cvs.addEventListener('pointercancel', e => { if (grab && e.pointerId === grab.id) endGrab(e, false); down = null; });
  cvs.addEventListener('lostpointercapture', e => { if (grab && e.pointerId === grab.id && !(grab.part.kind === 'key' && grab.touch)) endGrab(e, false); });
  cvs.addEventListener('pointerleave', () => { els.hoverTag.hidden = true; });

  /* the computer keyboard plays it too, laid out like a piano from the instrument's first key, the low F, so A is
     the leftmost key: A S D F G H J K L ; ' on the white keys, W E R Y U O P [ on the black ones (US key names);
     Z and X move an octave down and up. Physical key positions, so it works the same on any keyboard layout. Only
     while the workshop is on screen and nothing is being typed. */
  const KB = ['KeyA','KeyW','KeyS','KeyE','KeyD','KeyR','KeyF','KeyG','KeyY','KeyH','KeyU','KeyJ','KeyK','KeyO','KeyL','KeyP','Semicolon','BracketLeft','Quote'];
  // + and − (main row or numpad, any layout): the step the old dock buttons took (×0.7), eased like the wheel
  const ZOOM_KEYS = new Map([['+', -.36], ['=', -.36], ['-', .36], ['_', .36]]);
  const keyByMidi = new Map(parts.filter(p => p.kind === 'key').map(p => [p.midi, p]));
  const typing = new Map();   // physical key -> instrument key it is holding
  // the window starts on an F: the low one, up to the highest F that still reaches a key
  const KB_TOP = LOW_KEY + 12*Math.floor((Math.max(LOW_KEY, ...keyByMidi.keys()) - LOW_KEY)/12);
  let kbBase = LOW_KEY;
  const onStage = () => { const r = vp.getBoundingClientRect(); return document.body.classList.contains('ready') && r.right > 40 && r.left < innerWidth - 40; };
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || !onStage()) return;
    const el = e.target; if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    if (e.code === 'KeyZ' || e.code === 'KeyX'){ if (!e.repeat) kbBase = Math.max(LOW_KEY, Math.min(KB_TOP, kbBase + (e.code === 'KeyX' ? 12 : -12))); e.preventDefault(); return; }
    const i = KB.indexOf(e.code);
    if (i < 0){
      // keys that play notes win; + and − zoom around the pivot, and holding one keeps going smoothly
      const z = ZOOM_KEYS.get(e.key); if (!z) return;
      e.preventDefault(); queueZoom(null, e.repeat ? z*.35 : z);
      return;
    }
    e.preventDefault();
    if (e.repeat || typing.has(e.code)) return;
    const p = keyByMidi.get(kbBase + i); if (!p) return;
    typing.set(e.code, p); pressKey(p);
  });
  window.addEventListener('keyup', e => { const p = typing.get(e.code); if (!p) return; typing.delete(e.code); releaseKey(p); });
  // letting go of everything when the window loses focus, so no note hangs
  window.addEventListener('blur', () => { typing.forEach(p => releaseKey(p)); typing.clear(); if (voice) voice.allOff(); });
  // Luz: the hour of the day. Each stretch of the slider is a scene (morning = studio, afternoon = golden hour, night)
  // and inside each one the light rises and falls as in a day: brighter towards midday, softer as the afternoon goes
  // and late at night
  const LIGHTS = ['estudio', 'dorada', 'noche'], DAY_AT = [20, 56, 86];
  const dayZone = v => v < 40 ? 0 : v < 72 ? 1 : 2;
  const dayGain = v => v < 40 ? .86 + .26*v/40 : v < 72 ? 1.1 - .26*(v - 40)/32 : 1.05 - .3*(v - 72)/28;
  const dayRange = document.getElementById('lightRange');
  let dayAt = -1;
  function showDay(v){
    const z = dayZone(v);
    dayRange.style.setProperty('--sun', ['#f6d77a', '#f08a3c', '#aab8dc'][z]);
    dayRange.setAttribute('aria-valuetext', t('light.' + LIGHTS[z]));
    document.querySelector('.orb-scene').dataset.light = z;
    document.querySelectorAll('#lightDay [data-z]').forEach(s => s.setAttribute('aria-current', String(+s.dataset.z === z)));
    return z;
  }
  dayRange.addEventListener('input', () => {
    const v = +dayRange.value, z = showDay(v);
    ESCENAS.day(dayGain(v));
    if (z !== dayAt){ dayAt = z; ESCENAS.show(LIGHTS[z], true); document.dispatchEvent(new CustomEvent('luz', {detail:LIGHTS[z]})); }
  });
  els.viewTools.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) goView(b.dataset.view); });

  /* snapshots */
  // the gallery's picture: whatever the scene on screen, it is taken in the neutral studio light on white, and the
  // scene comes back right after. With Confeti, only the bits on the instrument go in the picture, not the floor's.
  // Every picture has the panel at its factory angle (64°), whatever the angle on screen, and no patch cable
  function compose(w, h, {view} = {}){
    const size = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio();
    const cp = camera.position.clone(), ct = controls.target.clone(), ca = camera.aspect;
    const angWas = +els.angle.value, angShot = +els.angle.defaultValue;
    if (angWas !== angShot) setAngle(angShot);
    const cableBack = cableShot && cableShot();
    ESCENAS.neutral();
    const conf = confettiOn && confetti; if (conf) conf.floor(false);
    const moodWas = moodK; if (moodWas) applyMood(0);
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w/h; fitFov(); setStage(false);
    if (view){ camera.position.set(...VIEWS[view].p); camera.lookAt(new THREE.Vector3(...VIEWS[view].t)); } else camera.lookAt(ct);
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    const x = out.getContext('2d'), g = x.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#f7f7f8'); g.addColorStop(1,'#ececef'); x.fillStyle = g; x.fillRect(0,0,w,h);
    x.drawImage(renderer.domElement, 0, 0, w, h);
    if (conf) conf.floor(true);
    renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false); camera.aspect = ca; fitFov(); setStage(pageDark());
    if (moodWas) applyMood(moodWas);
    if (cableBack) cableBack();
    if (angWas !== angShot) setAngle(angWas);
    ESCENAS.reapply();
    camera.position.copy(cp); controls.target.copy(ct); camera.updateProjectionMatrix(); controls.update();
    renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
    return out;
  }

  /* ================= ESCENAS: Estudio, Hora dorada y Sesión de noche (dirección escenográfica) ================= */
  const ESCENAS = (() => {
    const AGX = THREE.AgXToneMapping ?? THREE.ACESFilmicToneMapping;
    const cyc = stage.children.find(o => o.isMesh);
    const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
    const du = dust.material.uniforms;
    const D = {
      tm: renderer.toneMapping, keyCol: key.color.clone(), keyPos: key.position.clone(),
      haloAng: halo.angle, haloPen: halo.penumbra, haloTgt: halo.target.position.clone(), light: STAGE.light, dark: STAGE.dark,
      views: JSON.parse(JSON.stringify(VIEWS)),
      rimPos: rim.position.clone(), rimCol: rim.color.clone(),
      dust: {o: du.uOrigin.value, d: du.uDir.value, c: du.uCos.value, m: du.uSunMat.value, col: du.uColor.value.clone()}
    };
    const tex = (cv, rep) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = maxAniso; return t; };
    const canvas = S => { const cv = document.createElement('canvas'); cv.width = cv.height = S; return [cv, cv.getContext('2d')]; };
    const rnd = (a, b) => a + Math.random()*(b - a);
    /* el cuarto (hora dorada y noche) arranca oculto: sus texturas (tablas, revoque, listones, enchapados, fresno) se
       pintan recién cuando hace falta, así no frenan la apertura (eran un quinto de segundo en una compu, casi un segundo
       en un teléfono). later() guarda cada pintura; paintRoom() las hace todas antes del primer cuadro en que el cuarto se
       ve, y mientras tanto se van haciendo de a una en los ratos libres después de la apertura. Hasta entonces ninguna
       textura se subió a la placa (el cuarto no se dibujó), así que se suben ya pintadas */
    const paintQ = [], later = f => { paintQ.push(f); };
    const paintRoom = () => { while (paintQ.length) paintQ.shift()(); };

    /* ---------- materiales del cuarto ---------- */
    // tablas de roble: corren hacia la cámara, cada una con su tono, veta, uniones y una junta oscura
    const planks = (() => {
      const S = 1024, N = 8, w = S/N, [cv, c] = canvas(S), [bv, b] = canvas(S);
      later(() => {
      b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
      for (let i = 0; i < N; i++){
        let y = -rnd(0, S);
        while (y < S){
          const len = rnd(S*.45, S*1.1), h = rnd(27, 33), l = rnd(40, 48);
          c.fillStyle = `hsl(${h} ${rnd(22, 30)}% ${l}%)`; c.fillRect(i*w, y, w, len);
          for (let k = 0; k < 46; k++){   // veta
            const x0 = i*w + rnd(2, w - 2), amp = rnd(.5, 3.5), f = rnd(.004, .02), ph = rnd(0, 9);
            c.strokeStyle = Math.random() < .6 ? `rgba(40,22,10,${rnd(.04, .14)})` : `rgba(235,200,150,${rnd(.04, .12)})`;
            c.lineWidth = rnd(.5, 2.2); c.beginPath();
            for (let t = 0; t <= len; t += 6){ const x = Math.min(i*w + w - 1, Math.max(i*w + 1, x0 + Math.sin(t*f + ph)*amp)); t ? c.lineTo(x, y + t) : c.moveTo(x, y); }
            c.stroke();
          }
          c.fillStyle = 'rgba(25,14,6,.75)'; c.fillRect(i*w, y, w, 2);   // unión de testa
          b.fillStyle = '#202020'; b.fillRect(i*w, y, w, 2);
          y += len;
        }
        c.fillStyle = 'rgba(20,11,5,.85)'; c.fillRect(i*w, 0, 2, S);   // junta
        b.fillStyle = '#101010'; b.fillRect(i*w, 0, 2, S);
      }
      const g = c.getImageData(0, 0, S, S), d = g.data;   // poro fino
      for (let i = 0; i < d.length; i += 4){ const n = (Math.random() - .5)*14; d[i] += n; d[i+1] += n; d[i+2] += n; }
      c.putImageData(g, 0, 0);
      });
      const map = tex(cv, 900/96), bump = tex(bv, 900/96); map.colorSpace = THREE.SRGBColorSpace; return {map, bump};
    })();
    // revoque a la cal: manchas amplias y muy suaves, poro fino
    const plaster = (() => {
      const S = 1024, [cv, c] = canvas(S), [bv, b] = canvas(S);
      later(() => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S); b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
      for (let i = 0; i < 260; i++){
        const x = rnd(0, S), y = rnd(0, S), r = rnd(30, 220), dk = Math.random() < .5;
        for (const [ox, oy] of [[0,0],[S,0],[-S,0],[0,S],[0,-S]]){
          const g = c.createRadialGradient(x+ox, y+oy, 0, x+ox, y+oy, r);
          g.addColorStop(0, dk ? `rgba(120,95,70,${rnd(.02, .06)})` : `rgba(255,250,240,${rnd(.03, .08)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.fillRect(x+ox-r, y+oy-r, 2*r, 2*r);
          const h = b.createRadialGradient(x+ox, y+oy, 0, x+ox, y+oy, r*.6);
          h.addColorStop(0, dk ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.08)'); h.addColorStop(1, 'rgba(0,0,0,0)');
          b.fillStyle = h; b.fillRect(x+ox-r, y+oy-r, 2*r, 2*r);
        }
      }
      for (const [ctx, k] of [[c, 6], [b, 40]]){
        const g = ctx.getImageData(0, 0, S, S), d = g.data;
        for (let i = 0; i < d.length; i += 4){ const n = (Math.random() - .5)*k; d[i] += n; d[i+1] += n; d[i+2] += n; }
        ctx.putImageData(g, 0, 0);
      }
      });
      const map = tex(cv, 900/220), bump = tex(bv, 900/220); map.colorSpace = THREE.SRGBColorSpace; return {map, bump};
    })();
    // listones acústicos de nogal (estudio de grabación de los 70)
    const slats = (() => {
      const S = 1024, N = 14, w = S/N, [cv, c] = canvas(S), [bv, b] = canvas(S);
      later(() => {
      c.fillStyle = '#0b0705'; c.fillRect(0, 0, S, S); b.fillStyle = '#000'; b.fillRect(0, 0, S, S);
      for (let i = 0; i < N; i++){
        const x = i*w + w*.14, ww = w*.72;
        c.fillStyle = `hsl(${rnd(20, 28)} ${rnd(35, 45)}% ${rnd(22, 30)}%)`; c.fillRect(x, 0, ww, S);
        for (let k = 0; k < 30; k++){
          const x0 = x + rnd(1, ww - 1), amp = rnd(.4, 2.5), f = rnd(.004, .02), ph = rnd(0, 9);
          c.strokeStyle = Math.random() < .65 ? `rgba(20,10,4,${rnd(.1, .3)})` : `rgba(210,160,110,${rnd(.04, .1)})`;
          c.lineWidth = rnd(.5, 2); c.beginPath();
          for (let t = 0; t <= S; t += 8){ const xx = Math.min(x + ww - 1, Math.max(x + 1, x0 + Math.sin(t*f + ph)*amp)); t ? c.lineTo(xx, t) : c.moveTo(xx, 0); }
          c.stroke();
        }
        const g = b.createLinearGradient(x, 0, x + ww, 0); g.addColorStop(0, '#9a9a9a'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#9a9a9a');
        b.fillStyle = g; b.fillRect(x, 0, ww, S);
      }
      });
      const map = tex(cv, 1), bump = tex(bv, 1); map.repeat.set(900/80, 450/80); bump.repeat.copy(map.repeat); map.colorSpace = THREE.SRGBColorSpace; return {map, bump};
    })();
    // alfombra de lana oscura para la noche
    const carpet = (() => {
      const S = 512, [cv, c] = canvas(S);
      later(() => {
      const g = c.createImageData(S, S), d = g.data;
      for (let i = 0; i < d.length; i += 4){ const n = 90 + (Math.random() - .5)*70; d[i] = n; d[i+1] = n; d[i+2] = n; d[i+3] = 255; }
      c.putImageData(g, 0, 0);
      });
      const t = tex(cv, 900/30); return t;
    })();
    const fade = m => {   // el borde del cuarto se funde con la página, igual que el ciclorama
      m.onBeforeCompile = s => {
        s.vertexShader = 'varying vec3 vRoomW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvRoomW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = 'varying vec3 vRoomW;\n' + s.fragmentShader.replace('#include <dithering_fragment>',
          '#include <dithering_fragment>\ngl_FragColor.a *= (1.0 - smoothstep(180.0, 400.0, length(vRoomW.xz))) * (1.0 - smoothstep(160.0, 380.0, vRoomW.y));');
      };
      return m;
    };
    const RM = {
      oak:     fade(new THREE.MeshStandardMaterial({map:planks.map, bumpMap:planks.bump, bumpScale:.6, color:"#56473c", roughness:.7, envMapIntensity:.4, transparent:true, polygonOffset:true, polygonOffsetFactor:2, polygonOffsetUnits:2})),
      plaster: fade(new THREE.MeshStandardMaterial({map:plaster.map, bumpMap:plaster.bump, bumpScale:1.2, color:'#e2d3bf', roughness:.95, envMapIntensity:.25, transparent:true})),
      slats:   fade(new THREE.MeshStandardMaterial({map:slats.map, bumpMap:slats.bump, bumpScale:4, color:'#ffffff', roughness:.6, envMapIntensity:.35, transparent:true})),
      carpet:  fade(new THREE.MeshStandardMaterial({color:"#2f241e", bumpMap:carpet, bumpScale:2, roughness:1, envMapIntensity:.1, transparent:true, polygonOffset:true, polygonOffsetFactor:2, polygonOffsetUnits:2}))
    };
    const room = new THREE.Group(); room.visible = false; stage.add(room);
    { const obr = scene.onBeforeRender; scene.onBeforeRender = (r, s, cam) => { if (room.visible && paintQ.length) paintRoom(); obr(r, s, cam); }; }
    const paintIdle = () => {
      if (!paintQ.length) return;
      const now = performance.now();
      if (intro || tween || down || grab || now - movedAt < 1500 || now < INTRO.at + 5000){ setTimeout(paintIdle, 700); return; }
      paintQ.shift()();
      if (window.requestIdleCallback) requestIdleCallback(paintIdle, {timeout: 3000}); else setTimeout(paintIdle, 250);
    };
    setTimeout(paintIdle, 3000);
    let holdRoom = false;   // de noche el cuarto no sigue a la cámara: el soporte y el sinte no se desalinean al girar
    { const obr = scene.onBeforeRender; scene.onBeforeRender = (r, s, cam) => { obr(r, s, cam); if (holdRoom && stage.rotation.y){ stage.rotation.y = 0; stage.updateMatrixWorld(true); } }; }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), RM.oak); floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; floor.renderOrder = -3;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(900, 450), RM.plaster); wall.receiveShadow = true; wall.renderOrder = -3;
    room.add(floor, wall);
    // un mueble largo de roble aceitado contra la pared: el sinte apoyado donde se toca, el canto al sol y el piso
    // del cuarto más abajo, en sombra
    const TABLE = {front:46, back:-40, thick:4.5, width:400, floorY:-76};
    /* aparador de teca de los 70: una sola tapa enchapada, sin tablas ni juntas, con el dibujo de "catedrales" del
       corte tangencial corriendo a lo largo; las puertas, con la veta vertical y una junta fina entre cada una */
    const veneer = (W, H, nCath, P = {}) => { P = Object.assign({base:"hsl(27 48% 43%)", dark:"80,36,10", light:"240,180,110", ink:"58,24,6", pore:"40,16,4"}, P);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
      later(() => {
      c.fillStyle = P.base; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++){   // franjas largas de tono, a favor de la veta
        const y = rnd(0, H), h = rnd(3, H*.22), g = c.createLinearGradient(0, y - h, 0, y + h);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, Math.random() < .55 ? `rgba(${P.dark},${rnd(.05, .14)})` : `rgba(${P.light},${rnd(.04, .11)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(0, y - h, W, 2*h);
      }
      for (let i = 0; i < 260; i++){   // veta recta y fina
        const y0 = rnd(0, H), amp = rnd(.3, 2), f = rnd(.002, .008), ph = rnd(0, 9);
        c.strokeStyle = `rgba(${P.ink},${rnd(.04, .16)})`; c.lineWidth = rnd(.4, 1.4); c.beginPath();
        for (let x = 0; x <= W; x += 16){ const y = y0 + Math.sin(x*f + ph)*amp; x ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
      for (let k = 0; k < nCath; k++){   // catedrales: arcos anidados que apuntan a lo largo y siguen como veta recta
        const yc = rnd(H*.15, H*.85), dir = Math.random() < .5 ? 1 : -1, xc = dir > 0 ? rnd(W*.35, W*.9) : rnd(W*.1, W*.65), n = 10 + (Math.random()*10|0);
        for (let i = 0; i < n; i++){
          const w = 2 + i*rnd(2.4, 3.6), len = 60 + i*rnd(16, 26), tip = xc + dir*i*rnd(5, 10), far = dir > 0 ? 0 : W, ph = rnd(0, 9);
          const wob = x => Math.sin(x*.006 + ph)*1.2;
          c.strokeStyle = `rgba(${P.ink},${rnd(.14, .36)})`; c.lineWidth = rnd(.8, 2.6); c.beginPath();
          c.moveTo(far, yc - w + wob(far)); c.lineTo(tip - dir*len, yc - w + wob(tip - dir*len));
          for (let t = -1; t <= 1.001; t += .05) c.lineTo(tip - dir*len*t*t, yc + t*w);
          c.lineTo(far, yc + w + wob(far)); c.stroke();
        }
      }
      const g = c.getImageData(0, 0, W, H), d = g.data;   // poro: guiones cortos y oscuros a lo largo
      for (let i = 0; i < d.length; i += 4){ const n = (Math.random() - .5)*10; d[i] += n; d[i+1] += n; d[i+2] += n; }
      c.putImageData(g, 0, 0);
      c.fillStyle = `rgba(${P.pore},.28)`;
      for (let i = 0; i < W*H/220; i++) c.fillRect(rnd(0, W), rnd(0, H), rnd(2, 7), .8);
      });
      return cv;
    };
    const table = (() => {
      const depth = TABLE.front - TABLE.back;
      const mk = (cv, rx, ry, srgb) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const topCv = veneer(2048, 448, 5);
      const top = fade(new THREE.MeshPhysicalMaterial({map:mk(topCv, 1, 1, true), bumpMap:mk(topCv, 1, 1), bumpScale:.12, color:'#e8d2bc', roughness:.6, specularIntensity:.45, specularColor:new THREE.Color('#ffe0bc'), envMapIntensity:.22, transparent:true, polygonOffset:true, polygonOffsetFactor:2, polygonOffsetUnits:2}));
      const edge = fade(new THREE.MeshPhysicalMaterial({map:mk(topCv, 1, TABLE.thick/depth, true), color:'#d9bfa6', roughness:.6, specularIntensity:.45, specularColor:new THREE.Color('#ffe0bc'), envMapIntensity:.22, transparent:true}));
      const m = new THREE.Mesh(new THREE.BoxGeometry(TABLE.width, TABLE.thick, depth), [edge, edge, top, edge, edge, edge]);
      m.position.set(0, -TABLE.thick/2, (TABLE.front + TABLE.back)/2); m.castShadow = m.receiveShadow = true; m.renderOrder = -3; m.visible = false;
      // el cuerpo del aparador, con el frente apenas retirado bajo la tapa: cuatro puertas de veta vertical
      const h = -TABLE.floorY - TABLE.thick, inset = 3;
      const door = (() => {
        const src = veneer(1024, 768, 2), cv = document.createElement('canvas'); cv.width = 768; cv.height = 1024; const c = cv.getContext('2d');
        later(() => {
        c.translate(384, 512); c.rotate(Math.PI/2); c.drawImage(src, -512, -384); c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = 'rgba(20,8,2,.92)'; c.fillRect(0, 0, 5, 1024);   // junta entre puertas
        const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.06, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(0, 0, 768, 1024);   // la sombra de la tapa sobre el frente
        });
        return cv;
      })();
      const body = fade(new THREE.MeshPhysicalMaterial({map:mk(door, 4, 1, true), bumpMap:mk(door, 4, 1), bumpScale:.12, color:'#cfb59c', roughness:.6, specularIntensity:.45, specularColor:new THREE.Color('#ffe0bc'), envMapIntensity:.22, transparent:true}));
      const b = new THREE.Mesh(new THREE.BoxGeometry(TABLE.width - 2*inset, h, depth - inset), body);
      b.position.set(0, -TABLE.thick - h/2 - m.position.y, -inset/2); b.castShadow = b.receiveShadow = true; b.renderOrder = -3;
      m.add(b);
      // cantos redondeados: la tapa toma una línea de luz en el borde, como un mueble hecho a mano
      import('three/addons/geometries/RoundedBoxGeometry.js').then(({RoundedBoxGeometry}) => {
        m.geometry.dispose(); m.geometry = new RoundedBoxGeometry(TABLE.width, TABLE.thick, depth, 4, 1.1);
        b.geometry.dispose(); b.geometry = new RoundedBoxGeometry(TABLE.width - 2*inset, h, depth - inset, 3, .5);
        dirty = true;
      });
      room.add(m); return m;
    })();

    /* superficies del aparador para curar: cada una contrasta con el nogal del sinte de otra manera */
    const SURF = (() => {
      const mk = (cv, rx, ry, srgb) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const depth = TABLE.front - TABLE.back;
      const PO = {polygonOffset:true, polygonOffsetFactor:2, polygonOffsetUnits:2};
      const set = (top, edge, body) => ({top, edge, body});
      const teca = set(table.material[2], table.material[0], table.children[0].material);
      const cnv = (W, H) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return [cv, cv.getContext('2d')]; };
      const topShade = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.06, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };

      /* fresno natural, aceitado: se genera como madera de verdad. La tabla corta los anillos del tronco en un ángulo
         leve, así aparecen las catedrales; cada anillo tiene leño temprano pálido, con una hilera de poros abiertos
         justo después del límite (el fresno es de porosidad en anillo), y leño tardío más denso y oscuro. Color paja,
         apenas grisáceo, sin naranja */
      const ash = (W, H, cmW, cmH, vertical, seed) => {
        const [cv, c] = cnv(W, H), [bv, b] = cnv(W, H);
        later(() => {
        const img = c.createImageData(W, H), bimg = b.createImageData(W, H), d = img.data, e = bimg.data;
        const hsh = (i, j) => { let h = (i*374761393 + j*668265263 + seed*1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
        const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy);
          return (hsh(i, j)*(1 - u) + hsh(i + 1, j)*u)*(1 - v) + (hsh(i, j + 1)*(1 - u) + hsh(i + 1, j + 1)*u)*v; };
        const ss = (a, bb, t) => { const k = Math.min(1, Math.max(0, (t - a)/(bb - a))); return k*k*(3 - 2*k); };
        const L = vertical ? cmH : cmW, A = vertical ? cmW : cmH;   // a lo largo y a lo ancho de la veta, en cm
        // la tapa son tablas encoladas de unos 20 cm: cada una con su catedral, su ancho de anillo y su tono
        const nB = Math.max(1, Math.round(A/21)), bw = A/nB, BD = [];
        for (let i = 0; i < nB; i++){ const d0 = rnd(4, 10); BD.push({yc:i*bw + bw*rnd(.3, .7), d0, x0:L*rnd(.15, .85), sl:rnd(.45, .85)*(d0 - 1)/(L*.85)*(Math.random() < .5 ? 1 : -1), ring:rnd(.95, 1.35), tone:rnd(-7, 7)}); }
        const E = [240, 217, 176], LT = [204, 168, 120];   // leño temprano / tardío
        for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){
          const X = vertical ? py/H*cmH : px/W*cmW, Y = vertical ? px/W*cmW : py/H*cmH;
          const B = BD[Math.min(nB - 1, Math.floor(Y/bw))];
          const dd = B.d0 + B.sl*(X - B.x0) + (vn(X*.035, Y*.07) - .5)*1.6 + (vn(X*.14, Y*.28) - .5)*.3;
          let r = Math.sqrt((Y - B.yc + (vn(X*.018, B.yc) - .5)*4)**2 + dd*dd);
          r += (vn(r*.32, B.yc*.1) - .5)*1.1*B.ring;   // anillos de ancho irregular, como años más o menos lluviosos
          const ph = (r/B.ring) % 1, late = ss(.3, .97, ph)*.64;   // bandas anchas y suaves, no líneas duras
          const poreZone = ph < .22 ? 1 - ph/.22 : 0;
          const pore = poreZone > 0 && hsh(Math.floor(X*2.6), Math.floor(Y*7)) > .5 - poreZone*.25 ? poreZone : 0;
          const tone = (vn(X*.012, Y*.04) - .5)*12 + B.tone + (Math.random() - .5)*5;
          const k = (py*W + px)*4;
          for (let ch = 0; ch < 3; ch++) d[k + ch] = E[ch] + (LT[ch] - E[ch])*late + tone - pore*(ch === 2 ? 12 : 16);
          d[k + 3] = 255;
          const bump = 200 - late*18 - pore*55; e[k] = e[k + 1] = e[k + 2] = bump; e[k + 3] = 255;
        }
        c.putImageData(img, 0, 0); b.putImageData(bimg, 0, 0);
        if (vertical){ c.fillStyle = 'rgba(70,52,32,.8)'; c.fillRect(0, 0, 3, H); b.fillStyle = '#000'; b.fillRect(0, 0, 3, H); topShade(c, W, H); }   // junta entre puertas
        });
        return [cv, bv];
      };
      const [aT, aTb] = ash(2048, 448, TABLE.width, depth, false, 11), [aD, aDb] = ash(768, 1024, (TABLE.width - 6)/4, -TABLE.floorY - TABLE.thick, true, 23);
      // aceite, no barniz: el aceite entra en la madera, así que no hay capa que refleje el cuarto. El brillo es bajo,
      // cálido y aparece sólo cuando la luz roza la superficie
      const oil = o => fade(new THREE.MeshPhysicalMaterial(Object.assign({color:'#ffffff', roughness:.62, specularIntensity:.45, specularColor:new THREE.Color('#ffe4c4'), envMapIntensity:.22, transparent:true}, o)));
      const fresno = set(
        oil({map:mk(aT, 1, 1, true), bumpMap:mk(aTb, 1, 1), bumpScale:.12, ...PO}),
        oil({map:mk(aT, 1, TABLE.thick/depth, true), color:'#f4efe6'}),
        oil({map:mk(aD, 4, 1, true), bumpMap:mk(aDb, 4, 1), bumpScale:.12, color:'#f7f2ea'}));

      const SET = {fresno, teca};
      function setSurface(k){ const s = SET[k]; table.material = [s.edge, s.edge, s.top, s.edge, s.edge, s.edge]; table.children[0].material = s.body; state.surface = k; dirty = true; }
      return {setSurface, SET};
    })();

    /* ---------- hora dorada: mesa de trabajo, tono de pared y dos objetos con historia ---------- */
    // la mesa del músico: tapa gruesa de canto redondeado y cuatro patas finas; por debajo pasan el aire y la luz
    const DESK = {w:170, thick:5};
    const desk = (() => {
      const g = new THREE.Group(); g.visible = false; room.add(g);
      const depth = TABLE.front - TABLE.back, zc = (TABLE.front + TABLE.back)/2;
      const top = new THREE.Mesh(new THREE.BoxGeometry(DESK.w, DESK.thick, depth), []);
      top.position.set(0, -DESK.thick/2, zc); top.castShadow = top.receiveShadow = true; top.renderOrder = -3; g.add(top);
      import('three/addons/geometries/RoundedBoxGeometry.js').then(({RoundedBoxGeometry}) => { top.geometry.dispose(); top.geometry = new RoundedBoxGeometry(DESK.w, DESK.thick, depth, 4, 1.5); dirty = true; });
      const legMat = new THREE.MeshPhysicalMaterial({color:'#d9c29c', roughness:.6, specularIntensity:.45, specularColor:new THREE.Color('#ffe0bc'), envMapIntensity:.22});
      const legH = -TABLE.floorY - DESK.thick - 6, legGeo = new THREE.CylinderGeometry(2.2, 1.4, legH, 24);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]){
        const l = new THREE.Mesh(legGeo, legMat); l.position.set(sx*(DESK.w/2 - 10), -DESK.thick - 6 - legH/2, zc + sz*(depth/2 - 9));
        l.rotation.z = -sx*.035; l.rotation.x = sz*.035;   // apenas abiertas, como las patas de los 60 y 70
        l.castShadow = l.receiveShadow = true; g.add(l);
      }
      const apron = new THREE.Mesh(new THREE.BoxGeometry(DESK.w - 24, 6, depth - 22), legMat);   // el bastidor, retirado bajo la tapa
      apron.position.set(0, -DESK.thick - 3, zc); apron.castShadow = apron.receiveShadow = true; g.add(apron);
      g.userData = {top, legMat}; return g;
    })();
    const deskCache = {};
    function deskSurface(k){
      if (!deskCache[k]){
        const s = SURF.SET[k], sx = DESK.w/TABLE.width;
        const cl = m => { const c = fade(m.clone());
          for (const key of ['map', 'bumpMap']) if (m[key]){ c[key] = m[key].clone(); c[key].repeat.set(m[key].repeat.x*sx, m[key].repeat.y); c[key].needsUpdate = true; }
          return c; };
        deskCache[k] = {top:cl(s.top), edge:cl(s.edge)};
      }
      const {top, edge} = deskCache[k];
      desk.userData.top.material = [edge, edge, top, edge, edge, edge];
      desk.userData.legMat.color.set(k === 'teca' ? '#b98c66' : '#d9c29c');
    }

    // la pared: encalados con color, para que el sol tenga contra qué brillar
    const WALLS = {cal:'#e2d3bf'};   // la pared de cal; terracota y salvia quedaron afuera

    // objetos: hojas de patch anotadas a lápiz, un lápiz, y unos auriculares con el cable yendo al sinte
    const props = (() => {
      const g = new THREE.Group(); g.visible = false; room.add(g);
      const bb = new THREE.Box3().setFromObject(gltf.scene);
      const HAND = 'italic 44px "Bradley Hand", "Segoe Script", "Comic Sans MS", cursive';
      const sheetTex = (title, seed) => {
        const W = 1024, H = 724, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
        c.fillStyle = '#f2ead8'; c.fillRect(0, 0, W, H);
        const yel = c.createRadialGradient(W/2, H/2, H*.3, W/2, H/2, W*.7); yel.addColorStop(0, 'rgba(0,0,0,0)'); yel.addColorStop(1, 'rgba(170,130,60,.16)');
        c.fillStyle = yel; c.fillRect(0, 0, W, H);
        const ink = 'rgba(92,64,46,.85)'; c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 2;
        c.font = '600 22px Helvetica, Arial, sans-serif'; c.fillText('minimoog  ·  patch', 40, 52);
        c.font = '15px Helvetica, Arial, sans-serif'; c.fillText('NOMBRE', 560, 52); c.beginPath(); c.moveTo(640, 54); c.lineTo(980, 54); c.stroke();
        const secs = [['CONTROLLERS', .16, [[.5, .3], [.3, .55], [.7, .55]]], ['OSCILLATOR BANK', .26, [[.2, .25], [.5, .25], [.8, .25], [.2, .5], [.5, .5], [.8, .5], [.2, .75], [.5, .75], [.8, .75]]],
          ['MIXER', .16, [[.35, .2], [.35, .4], [.35, .6], [.35, .8], [.75, .3], [.75, .6]]], ['MODIFIERS', .3, [[.15, .3], [.38, .3], [.62, .3], [.85, .3], [.15, .65], [.38, .65], [.62, .65], [.85, .65]]], ['OUTPUT', .12, [[.5, .3], [.5, .65]]]];
        let x = 40; const y0 = 90, h = 560, wAll = W - 80; let rs = seed;
        const rr = () => { rs = (rs*9301 + 49297) % 233280; return rs/233280; };
        c.lineWidth = 1.6; c.strokeRect(40, y0, wAll, h);
        for (const [name, frac, knobs] of secs){
          const w = wAll*frac;
          c.beginPath(); c.moveTo(x + w, y0); c.lineTo(x + w, y0 + h); c.stroke();
          c.font = '600 13px Helvetica, Arial, sans-serif'; const tw = c.measureText(name).width; c.fillText(name, x + w/2 - tw/2, y0 + h - 16);
          for (const [kx, ky] of knobs){
            const cx = x + w*kx, cy = y0 + (h - 40)*ky, r = 20;
            c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
            for (let t = 0; t <= 10; t++){ const a = Math.PI*(.75 + 1.5*t/10); c.beginPath(); c.moveTo(cx + Math.cos(a)*(r + 4), cy + Math.sin(a)*(r + 4)); c.lineTo(cx + Math.cos(a)*(r + 9), cy + Math.sin(a)*(r + 9)); c.stroke(); }
            // la marca a lápiz: dónde va cada perilla para este sonido
            const a = Math.PI*(.75 + 1.5*rr());
            c.save(); c.strokeStyle = 'rgba(60,60,66,.8)'; c.lineWidth = 3.2; c.lineCap = 'round';
            c.beginPath(); c.moveTo(cx + Math.cos(a)*3, cy + Math.sin(a)*3); c.lineTo(cx + Math.cos(a)*(r - 2), cy + Math.sin(a)*(r - 2)); c.stroke(); c.restore();
          }
          x += w;
        }
        c.save(); c.fillStyle = 'rgba(58,58,64,.82)'; c.font = HAND; c.translate(650, 44); c.rotate(-.03); c.fillText(title, 0, 0); c.restore();
        c.save(); c.strokeStyle = 'rgba(58,58,64,.6)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(520, 330, 70, 42, -.1, 0, 7); c.stroke(); c.restore();   // un círculo a lápiz: "esta es la clave"
        const d = c.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4){ const n = (Math.random() - .5)*8; p[i] += n; p[i+1] += n; p[i+2] += n; } c.putImageData(d, 0, 0);
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t;
      };
      const sheet = (title, seed, curl) => {
        const geo = new THREE.PlaneGeometry(29.7, 21, 30, 20), pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++){   // el papel no queda plano: una esquina levantada y una onda leve
          const u = (pos.getX(i) + 14.85)/29.7, v = (pos.getY(i) + 10.5)/21;
          pos.setZ(i, Math.max(0, u + v - 1.55)**2*curl + Math.sin(u*5.3 + v*2.1)*.06);
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map:sheetTex(title, seed), roughness:.92, side:THREE.DoubleSide}));
        m.rotation.x = -Math.PI/2; m.castShadow = m.receiveShadow = true; return m;
      };
      const s1 = sheet('Bajo de la tarde', 17, 3), s2 = sheet('Cuerdas lentas', 71, 5);
      const sx = bb.max.x + 20, sz = bb.max.z - 14;
      s1.position.set(sx + 2, .09, sz - 3); s1.rotation.z = .22;
      s2.position.set(sx - 1, .16, sz + 2); s2.rotation.z = -.1;
      g.add(s1, s2);
      // el lápiz, apoyado sobre la hoja de arriba
      const pencil = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, 15.5, 6), new THREE.MeshPhysicalMaterial({color:'#d8a234', roughness:.35, clearcoat:.5}));
      const wood = new THREE.Mesh(new THREE.ConeGeometry(.38, 1.9, 6), new THREE.MeshStandardMaterial({color:'#e3c69c', roughness:.8})); wood.position.y = 15.5/2 + .95;
      const lead = new THREE.Mesh(new THREE.ConeGeometry(.12, .6, 6), new THREE.MeshStandardMaterial({color:'#2b2b2e', roughness:.4, metalness:.3})); lead.position.y = 15.5/2 + 1.9 - .05;
      const ferr = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 1.1, 16), new THREE.MeshStandardMaterial({color:'#c9c9cc', metalness:1, roughness:.3})); ferr.position.y = -15.5/2 - .55;
      const eraser = new THREE.Mesh(new THREE.CylinderGeometry(.37, .37, .9, 16), new THREE.MeshStandardMaterial({color:'#d98a7c', roughness:.9})); eraser.position.y = -15.5/2 - 1.5;
      pencil.add(body, wood, lead, ferr, eraser); pencil.traverse(o => { o.castShadow = o.receiveShadow = true; });
      pencil.rotation.set(0, 0, Math.PI/2); const pw = new THREE.Group(); pw.add(pencil); pw.rotation.y = .7; pw.position.set(sx - 4, .58, sz + 4); g.add(pw);

      // auriculares retro (según la referencia): copas ovaladas de plástico crema brillante con escalón en la tapa e
      // insignia plateada, almohadillas ovaladas gruesas de cuero negro, horquillas de alambre cromado con plaquita de
      // corredera y vincha plana de cuero marrón. Se modelan "puestos" (vincha arriba, copas a los costados)
      const hp = new THREE.Group();
      const creamM = new THREE.MeshPhysicalMaterial({color:'#e8ddb5', roughness:.26, clearcoat:.85, clearcoatRoughness:.1, side:THREE.DoubleSide});
      const padM = new THREE.MeshPhysicalMaterial({color:'#0c0c0c', roughness:.36, sheen:.2, sheenColor:new THREE.Color('#3a3a3a'), clearcoat:.45, clearcoatRoughness:.3});
      const brownM = new THREE.MeshPhysicalMaterial({color:'#4f2e1b', roughness:.5, sheen:.35, sheenColor:new THREE.Color('#b07a50'), clearcoat:.2, clearcoatRoughness:.45});
      const chrome = new THREE.MeshStandardMaterial({color:'#eef0f3', metalness:1, roughness:.14, envMapIntensity:2});
      const clothM = new THREE.MeshStandardMaterial({color:'#5a5650', roughness:1});   // tela del parlante, más clara que el cuero para que se lea la almohadilla
      const CX = 9.3, CR = 4.2, CS = 1.26, OY = CR*CS;   // centro de cada copa, radio y estiramiento del óvalo
      const yS = OY + 3.4, RISE = 8.6, AX = CX + .5;     // arranque de la vincha y cuánto sube
      const cup = s => {
        const c = new THREE.Group(), oval = new THREE.Group(); oval.scale.y = CS; c.add(oval);
        const cyl = (r, h, x, m, seg = 64) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); k.rotation.z = Math.PI/2; k.position.x = x; oval.add(k); return k; };
        { const prof = [[.01, 2.75], [1.2, 2.7], [2.2, 2.52], [3.05, 2.2], [3.65, 1.78], [4.02, 1.22], [4.2, .6], [4.22, .1], [4.12, 0]].map(([r, h]) => new THREE.Vector2(r*CR/4.2, h));
          const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), creamM); shell.rotation.z = -Math.PI/2; shell.position.x = -.9; oval.add(shell); }   // carcasa abombada, de bordes suaves
        cyl(CR*.8, .3, -1.1, clothM);                               // tela del parlante
        const pad = new THREE.Mesh(new THREE.TorusGeometry(CR*.82, 1.3, 26, 72), padM); pad.rotation.y = Math.PI/2; pad.position.x = -1.6; pad.scale.z = 1.05; oval.add(pad);   // almohadilla mullida
        const badge = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, .2, 40), chrome); badge.rotation.z = Math.PI/2; badge.scale.set(1, 1, 1.15); badge.position.set(1.62, -2.4, 0); c.add(badge);
        // horquilla de alambre: abraza la copa por arriba y pivota adelante y atrás
        const yoke = new THREE.CatmullRomCurve3(Array.from({length:21}, (_, i) => { const a = Math.PI*i/20; return new THREE.Vector3(.5, Math.sin(a)*(OY + 1.1), Math.cos(a)*(CR + .55)); }));
        c.add(new THREE.Mesh(new THREE.TubeGeometry(yoke, 60, .17, 8), chrome));
        for (const z of [-(CR + .55), CR + .55]){ const pv = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .5, 16), chrome); pv.rotation.x = Math.PI/2; pv.position.set(.5, 0, z); c.add(pv); }
        for (const z of [-.55, .55]){ const w = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, yS - OY - 1.1, 8), chrome); w.position.set(.5, (OY + 1.1 + yS)/2, z); c.add(w); }
        const plate = new THREE.Mesh(new THREE.BoxGeometry(.35, 2.6, 2.1), chrome); plate.position.set(.55, yS - .2, 0); c.add(plate);
        c.position.x = s*CX; c.scale.x = s; return c;
      };
      hp.add(cup(-1), cup(1));
      // vincha acolchada de cuero marrón, como la original: más gruesa y ancha arriba, donde va el relleno, y más fina
      // hacia las correderas; sección de almohadón (bordes redondeados, lomo inflado), grano de cuero y costura clara
      const bandPt = a => new THREE.Vector3(-Math.cos(a)*AX, yS + Math.pow(Math.sin(a), .62)*RISE, 0);   // arco de tope más plano
      const leatherGrain = (() => {
        const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
        c.fillStyle = '#808080'; c.fillRect(0, 0, S, S);
        for (let i = 0; i < 2600; i++){ const r = rnd(.6, 2.4); c.fillStyle = Math.random() < .5 ? `rgba(0,0,0,${rnd(.08, .22)})` : `rgba(255,255,255,${rnd(.06, .16)})`; c.beginPath(); c.arc(rnd(0, S), rnd(0, S), r, 0, 7); c.fill(); }
        const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
      })();
      brownM.bumpMap = leatherGrain; brownM.bumpScale = .35; brownM.bumpMap.repeat.set(2, 18);
      const band = (() => {
        const N = 160, SEG = 40, A0 = .03, A1 = Math.PI - .03, pos = [], uv = [], idx = [];
        const profile = (t, j) => {   // sección de almohadón: superelipse, con el lomo de arriba más inflado
          const W = 1.85 + .45*Math.sin(Math.PI*t), H = .5 + .42*Math.pow(Math.sin(Math.PI*t), .8), ang = j/SEG*Math.PI*2, cs = Math.cos(ang), sn = Math.sin(ang), e = .45;
          const x = Math.sign(cs)*Math.pow(Math.abs(cs), e)*W, y = Math.sign(sn)*Math.pow(Math.abs(sn), e)*H*(sn > 0 ? 1 : .55);
          return [x, y];
        };
        for (let i = 0; i <= N; i++){
          const t = i/N, a = A0 + (A1 - A0)*t, p = bandPt(a), q = bandPt(a + .001), tan = q.sub(p).normalize(), out = new THREE.Vector3(-tan.y, tan.x, 0);   // hacia afuera del arco
          for (let j = 0; j < SEG; j++){ const [x, y] = profile(t, j); pos.push(p.x + out.x*y, p.y + out.y*y, x); uv.push(j/SEG, t); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < SEG; j++){ const a0 = i*SEG + j, a1 = i*SEG + (j + 1)%SEG, b0 = a0 + SEG, b1 = a1 + SEG; idx.push(a0, b0, a1, a1, b0, b1); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, brownM); m.userData.profile = profile; return m;
      })();
      hp.add(band);
      // costura clara siguiendo los dos bordes del lomo
      { const stitchM = new THREE.MeshStandardMaterial({color:'#d8c4a0', roughness:.8});
        for (const side of [1, -1]){
          const pts = Array.from({length:81}, (_, i) => { const t = .04 + .92*i/80, a = .03 + (Math.PI - .06)*t, p = bandPt(a), q = bandPt(a + .001), tan = q.sub(p).normalize(), out = new THREE.Vector3(-tan.y, tan.x, 0);
            const W = 1.85 + .45*Math.sin(Math.PI*t), H = .5 + .42*Math.pow(Math.sin(Math.PI*t), .8);
            return p.clone().addScaledVector(out, H*.86).setZ(side*W*.8); });
          hp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .05, 6), stitchM));
        } }
      hp.traverse(o => { o.castShadow = o.receiveShadow = true; });
      const APEX = yS + RISE - .55;   // la cara interna de la vincha, la que apoya sobre el caño
      // sobre la mesa: acostados sobre la vincha, con las copas de canto
      const hpTable = new THREE.Group(); hp.rotation.x = -Math.PI/2; hpTable.add(hp);
      hpTable.rotation.y = .55; hpTable.position.set(bb.min.x - 19, 0, bb.max.z - 14); g.add(hpTable);
      hpTable.updateMatrixWorld(true); hpTable.position.y += .05 - new THREE.Box3().setFromObject(hpTable).min.y; hpTable.updateMatrixWorld(true);
      // el cable en espiral: sale de abajo de la copa más cercana al sinte y se estira hacia atrás del instrumento
      const ends = [new THREE.Vector3(-CX, -OY + .2, 0), new THREE.Vector3(CX, -OY + .2, 0)].map(v => hp.localToWorld(v));
      const from = ends[0].x > ends[1].x ? ends[0] : ends[1];
      const base = new THREE.CatmullRomCurve3([
        from, from.clone().add(new THREE.Vector3(2.5, -.4, 1.5)), new THREE.Vector3(from.x + 6, .8, from.z + 4), new THREE.Vector3(from.x + 11, .8, from.z - 3),
        new THREE.Vector3(bb.min.x - 5, .8, (bb.min.z + bb.max.z)/2 + 2), new THREE.Vector3(bb.min.x + 4, .7, bb.min.z - 5), new THREE.Vector3(bb.min.x + 14, 2.5, bb.min.z - 1.5)
      ], false, 'centripetal');
      const N = 1800, fr = base.computeFrenetFrames(N, false), pts = [], len = base.getLength(), turns = len*.7/.62;
      for (let i = 0; i <= N; i++){
        const t = i/N, p = base.getPointAt(t), a = t < .66 ? .55 : t < .74 ? .55*(1 - (t - .66)/.08) : 0, ang = Math.PI*2*turns*Math.min(t, .74)/.7;
        pts.push(p.add(fr.normals[i].clone().multiplyScalar(Math.cos(ang)*a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(ang)*a)));
      }
      const cm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N*2, .13, 6), new THREE.MeshPhysicalMaterial({color:'#121012', roughness:.42, clearcoat:.35}));
      cm.castShadow = cm.receiveShadow = true; g.add(cm); g.userData.cable = cm; g.userData.hp = hpTable; g.userData.hpModel = hp; g.userData.hpApex = APEX;
      return g;
    })();
    // soporte de caño cromado de los 70/80, como el original: en cada punta un caño grueso doblado en Z (tramo recto
    // arriba bajo el teclado que asoma adelante con tapón de goma, curva amplia atrás, diagonal larga que baja hacia el frente
    // y patín que vuelve hacia atrás y se levanta); atrás, dos varillas finas en V invertida desde una mordaza negra
    const stand = (() => {
      const g = new THREE.Group(); g.visible = false; room.add(g);
      const bb = new THREE.Box3().setFromObject(gltf.scene);
      const chromeT = new THREE.MeshStandardMaterial({color:'#fbf6ee', metalness:1, roughness:.12, envMapIntensity:2.4});
      const rubber = new THREE.MeshStandardMaterial({color:'#121110', roughness:.8});
      const blackM = new THREE.MeshPhysicalMaterial({color:'#0f0e0d', roughness:.4, clearcoat:.4});
      const TR = 1.1, F = TABLE.floorY + TR, R = 6.5; let T;
      const zTE = bb.max.z - 10, zTC = bb.min.z + 3, zFD = bb.max.z - 3, zFE = bb.min.z + 6.5;   // nada sobresale de la profundidad del sinte   // punta de arriba (frente), curva de arriba (atrás), pie de la diagonal (frente), punta del patín (atrás)
      const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);
      const openPath = pts => {   // polilínea abierta con las esquinas redondeadas
        const p = new THREE.CurvePath(); let start = pts[0];
        for (let i = 1; i < pts.length - 1; i++){
          const P = pts[i], a = pts[i - 1].clone().sub(P), b = pts[i + 1].clone().sub(P), r = Math.min(R, a.length()*.45, b.length()*.45);
          const A = P.clone().addScaledVector(a.normalize(), r), B = P.clone().addScaledVector(b.normalize(), r);
          p.add(new THREE.LineCurve3(start, A)); p.add(new THREE.QuadraticBezierCurve3(A, P, B)); start = B;
        }
        p.add(new THREE.LineCurve3(start, pts[pts.length - 1])); return p;
      };
      const along = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); return m; };
      const xs = [bb.min.x + 8, bb.max.x - 8], tips = [];
      // el caño de arriba toca el fondo real del sinte: se mide con rayos desde abajo, a lo largo de cada caño
      { const ray = new THREE.Raycaster(), meshes = []; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => { if (o.isMesh && o.visible) meshes.push(o); });
        let low = Infinity;
        for (const x of xs) for (let z = bb.min.z + 3; z <= bb.max.z - 3; z += 2){ ray.set(V(x, bb.min.y - 10, z), Y); const h = ray.intersectObjects(meshes, false)[0]; if (h) low = Math.min(low, h.point.y); }
        T = (isFinite(low) ? low : 0) - TR; g.userData.seatY = low; }
      const zc = bb.min.z + 7, top = V(0, T - .4, zc);   // la mordaza de la V, bajo el fondo del instrumento
      for (const x of xs){
        const foot = V(x, F, zFE);   // el patín termina recto en el piso
        const pts = [V(x, T, zTE), V(x, T, zTC), V(x, F, zFD), foot];
        g.add(new THREE.Mesh(new THREE.TubeGeometry(openPath(pts), 360, TR, 24), chromeT));
        { // tapón como el original: negro brillante, apenas más ancho que el caño, corto y con la cara abombada
          const capM = new THREE.MeshPhysicalMaterial({color:'#0b0b0b', roughness:.22, clearcoat:.9, clearcoatRoughness:.12});
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(TR*1.12, TR*1.12, .7, 40), capM); ring.rotation.x = Math.PI/2; ring.position.set(x, T, zTE + .3); g.add(ring);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(TR*1.12, 40, 16, 0, Math.PI*2, 0, Math.PI/2), capM); dome.rotation.x = Math.PI/2; dome.scale.set(1, .38, 1); dome.position.set(x, T, zTE + .65); g.add(dome); }
        const endCap = new THREE.Mesh(new THREE.CircleGeometry(TR*.92, 24), rubber); endCap.position.copy(foot).add(V(0, 0, -.01)); endCap.rotation.y = Math.PI; g.add(endCap);   // la boca del caño
        tips.push(foot);
      }
// la V de atrás, como en el original: cada varilla fina baja hasta la punta del patín y en sus últimos centímetros
// se va aplastando sin cortes, de redonda a lengüeta plana; la boca del caño grueso choca de frente contra esa
// lengüeta, casi a ras del piso
const pinchedRod = (from, to, len) => {   // varilla de 'from' a 'to' cuyo final se aplasta a lo largo de 'len' cm
  const d = from.clone().sub(to).normalize();                        // hacia arriba, de la punta a la mordaza
  const zz = V(0, 0, 1), n = zz.clone().addScaledVector(d, -d.dot(zz)).normalize(), w = new THREE.Vector3().crossVectors(d, n).normalize();
  const S = to.clone().addScaledVector(d, len), R0 = .5, RW = 1.32, RT = .15, RINGS = 28, SEG = 28, pos = [], idx = [];
  for (let i = 0; i <= RINGS; i++){
    const t = i/RINGS, k = t*t*(3 - 2*t), c = S.clone().lerp(to, t), a = R0 + (RW - R0)*k, b = R0 + (RT - R0)*k;
    for (let j = 0; j < SEG; j++){ const ang = j/SEG*Math.PI*2, p = c.clone().addScaledVector(w, Math.cos(ang)*a).addScaledVector(n, Math.sin(ang)*b); pos.push(p.x, p.y, p.z); }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++){ const a0 = i*SEG + j, a1 = i*SEG + (j + 1)%SEG, b0 = a0 + SEG, b1 = a1 + SEG; idx.push(a0, a1, b0, a1, b1, b0); }
  const cIdx = pos.length/3; pos.push(to.x, to.y, to.z); const last = RINGS*SEG;   // la punta, cerrada
  for (let j = 0; j < SEG; j++) idx.push(last + j, last + (j + 1)%SEG, cIdx);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(geo, chromeT));
  grp.add(along(new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, S.distanceTo(from), 18), chromeT), S, from));
  return grp;
};
for (const foot of tips){
  // la lengüeta queda justo detrás de la boca del patín, con su cara plana mirando al caño, y baja casi hasta el piso
  const end = foot.clone().add(V(0, -TR*.55, -.15));
  g.add(pinchedRod(top, end, 6.5));
}
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 3.2), blackM); clamp.position.set(0, T - .2, zc); g.add(clamp);
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 5.4, 12), chromeT); screw.rotation.z = Math.PI/2; screw.position.set(0, T - .4, zc); g.add(screw);
      // el gancho para los auriculares: una abrazadera negra en la diagonal del lateral derecho y una varilla cromada que
      // sale hacia afuera y termina levantándose
      { const x = xs[1], s = .3, P = V(x, T + (F - T)*s, zTC + (zFD - zTC)*s), dd = V(0, F - T, zFD - zTC).normalize();
        g.add(along(new THREE.Mesh(new THREE.CylinderGeometry(TR*1.4, TR*1.4, 2.6, 28), blackM), P.clone().addScaledVector(dd, -1.3), P.clone().addScaledVector(dd, 1.3)));
        const hook = new THREE.CatmullRomCurve3([V(x + TR*1.2, P.y, P.z), V(x + 4, P.y - .2, P.z), V(x + 6.6, P.y - .1, P.z), V(x + 7.5, P.y + .9, P.z), V(x + 7.6, P.y + 2.2, P.z)], false, 'centripetal');
        g.add(new THREE.Mesh(new THREE.TubeGeometry(hook, 40, .32, 12), chromeT));
        const tipCap = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 10), blackM); tipCap.position.set(x + 7.6, P.y + 2.3, P.z); g.add(tipCap);
        g.userData.hang = V(x + 5.6, P.y + .32 - .2, P.z); }
      g.traverse(o => { o.castShadow = o.receiveShadow = true; });
      return g;
    })();
    // los auriculares colgados del gancho de la pata, con la vincha apoyada en la varilla
    let hpHang = null;
    function hangHeadphones(){
      if (hpHang) return hpHang;
      hpHang = props.userData.hpModel.clone(); hpHang.rotation.set(0, -Math.PI/2, 0);
      const P = stand.userData.hang; hpHang.position.set(P.x, P.y - props.userData.hpApex, P.z); stand.add(hpHang); return hpHang;
    }
    function applyDorada(){
      const night = state.scene === 'noche'; if (!((state.scene === 'dorada' && state.prop) || night)) return;
      const k = state.furniture, onFloor = k === 'soporte';
      table.visible = k === 'aparador'; desk.visible = k === 'mesa'; stand.visible = onFloor; if (k === 'mesa') deskSurface(state.surface);
      // en el soporte no hay superficie bajo el sinte: sin reflejo ni sombra de contacto, y los objetos pasan al piso
      mirror.visible = contact.visible = !onFloor; contact2.visible = !onFloor;
      props.position.y = onFloor ? TABLE.floorY : 0; props.userData.cable.visible = !onFloor; props.userData.hp.visible = !onFloor;
      hangHeadphones().visible = onFloor && state.props;
      // the confetti that misses the instrument lies on the sideboard's or the desk's top (or falls past its edges to the
      // floor); on the stand there is no top under the synth, so all of it lands on the floor
      const topW = k === 'aparador' ? TABLE.width : k === 'mesa' ? DESK.w : 0;
      confettiGround((x, z) => Math.abs(x) < topW/2 && z > TABLE.back && z < TABLE.front ? 0 : TABLE.floorY);
      // con el soporte, la cámara se abre y baja para que se vean los patines y el piso
      Object.assign(VIEWS.tres, onFloor ? {p:[104, 55, 190], t:[0, 6, 0]} : PROP_VIEWS.tres); controls.maxDistance = onFloor ? 310 : 210;
      if (!night) RM.plaster.color.set(WALLS[state.wall]); props.visible = state.props; dirty = true;
    }
    const placeRoom = (wz, fm, wm, fy = 0, withTable = false) => {
      wall.position.set(0, 225 + fy, wz); floor.position.set(0, fy, wz + 450); floor.material = fm; wall.material = wm; table.visible = withTable;
    };
    // in the rooms the cable keeps to the back, along the wall, instead of crossing the floor (s: the end of the
    // plug's boot; loose: the plug lies on the ground). On the stand it lands on the floor behind the instrument and
    // runs along the wall to the right, out of frame; on the sideboard it crosses the top to the back edge, falls
    // between the top and the wall and runs along the floor the same way
    const behindTable = (s, loose) => { const B = TABLE.back, y = TABLE.floorY + .42, V = (x, yy, z) => new THREE.Vector3(x, yy, z);
      const run = [V(s.x + 20, y, B - 1.5), V(s.x + 60, y, B - 2.5), V(s.x + 260, y, B - 2.5)];
      if (confGround(s.x + 6, B + 2) < -1) return [loose ? V(s.x + 10, y, s.z - 4) : V(s.x + 4, y, B + 1), ...run];
      return [V(s.x + 5, .5, B + 3), V(s.x + 6, -.6, B - 1.3), V(s.x + 6.5, -12, B - 2.8), V(s.x + 7, -45, B - 3),
        V(s.x + 8, y + 8, B - 3.2), V(s.x + 11, y, B - 3.4), ...run.slice(1)]; };

    // sombra de contacto más densa y ceñida bajo la caja
    const contact2 = (() => {
      const [cv, c] = canvas(256);
      const g = c.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(20,12,6,.6)'); g.addColorStop(.55, 'rgba(20,12,6,.25)'); g.addColorStop(1, 'rgba(20,12,6,0)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(96, 50), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv), transparent:true, depthWrite:false}));
      m.rotation.x = -Math.PI/2; m.position.y = .04; m.renderOrder = -1; m.visible = false; scene.add(m); return m;
    })();
    contact2.position.x = contact.position.x; contact2.position.z = contact.position.z;

    /* ---------- persiana imperfecta + sombra de una planta ---------- */
    /* el viento: la persiana y la planta se pintan en capas separadas y se recomponen en cada cuadro. La persiana,
       colgada de arriba, se mece apenas; el ficus, más liviano, se mueve un poco más y con otro ritmo */
    const breeze = (() => {
      const S = 1024, [slit, a] = canvas(S), [plant, p] = canvas(S), [edgeCv, e] = canvas(S), [cv, c] = canvas(S);
      // capa 1: las rendijas de luz (blanco sobre transparente)
      a.fillStyle = '#fff';
      { const c = a; const slatsN = 34; let y = 0;
        for (let i = 0; i < slatsN; i++){
          const pitch = S/slatsN * rnd(.9, 1.1), open = pitch * rnd(.42, .56);
          c.save(); c.filter = `blur(${rnd(2, 3.2)}px)`;
          if (i === 11 || i === 22){ c.translate(S/2, y + pitch*.5); c.rotate(i === 11 ? .018 : -.024); c.translate(-S/2, -(y + pitch*.5)); }
          if (i === 17){ c.beginPath(); c.moveTo(0, y + pitch*.46); c.lineTo(S, y + pitch*.46); c.lineTo(S, y + pitch*.46 + open); c.quadraticCurveTo(S*.6, y + pitch*.46 + open*1.9, 0, y + pitch*.46 + open*1.3); c.fill(); }
          else c.fillRect(0, y + pitch*.46, S, open);
          c.restore(); y += pitch;
        }
        c.globalCompositeOperation = 'destination-out'; c.filter = 'blur(1.5px)';   // los cordones de la escalera
        for (const x of [S*.28, S*.71]) c.fillRect(x, 0, 3, S);
        c.globalCompositeOperation = 'source-over'; c.filter = 'none';
      }
      // capa 2: el ficus (negro sobre transparente)
      { const c = p; c.save(); c.translate(S*.24, -S*.17); c.scale(1.1, 1.1); c.filter = 'blur(4px)'; c.fillStyle = c.strokeStyle = '#000'; c.lineCap = 'round';
        const leaf = (x, y, an, L, W) => { c.save(); c.translate(x, y); c.rotate(an); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(W, -L*.15, W*.9, -L*.75, 0, -L); c.bezierCurveTo(-W*.9, -L*.75, -W, -L*.15, 0, 0); c.fill(); c.restore(); };
        c.lineWidth = 9; c.beginPath(); c.moveTo(S*.02, S*1.02); c.bezierCurveTo(S*.12, S*.8, S*.16, S*.62, S*.24, S*.5); c.stroke();
        c.lineWidth = 6; c.beginPath(); c.moveTo(S*.13, S*.74); c.bezierCurveTo(S*.2, S*.7, S*.3, S*.72, S*.36, S*.66); c.stroke();
        [[.24,.5,.5,150,52],[.2,.56,-.5,140,50],[.17,.64,.9,130,48],[.12,.72,-.9,135,46],[.36,.66,.3,140,50],[.31,.7,1.3,120,44],[.08,.84,1.1,125,44],[.26,.5,-.2,110,40]]
          .forEach(([x, y, an, L, W]) => leaf(S*x, S*y, an, L, W));
        c.restore(); }
      // capa 3: el borde suave del haz
      { const c = e; c.translate(S/2, S/2); c.scale(1, .82);
        const fd = c.createRadialGradient(0, 0, S*.36, 0, 0, S*.5);
        fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(.5, 'rgba(0,0,0,.15)'); fd.addColorStop(1, 'rgba(0,0,0,1)');
        c.fillStyle = fd; c.fillRect(-S, -S, 2*S, 2*S); }
      const PX = S*(.24 + 1.1*.02), PY = S*(-.17 + 1.1*1.02);   // la base del tallo: el ficus se mece desde ahí
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
      function draw(s){
        const sway = Math.sin(s*.63)*.6 + Math.sin(s*1.71 + 1.3)*.3 + Math.sin(s*3.9 + .4)*.1, gust = .55 + .45*Math.sin(s*.19);
        const leafy = Math.sin(s*.92 + .5)*.55 + Math.sin(s*2.37 + 2.1)*.3 + Math.sin(s*5.3)*.15;
        c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, S, S);
        c.save(); c.translate(S/2, 0); c.rotate(sway*.0016*gust); c.translate(-S/2, sway*1.3*gust); c.drawImage(slit, 0, 0); c.restore();
        c.save(); c.translate(PX, PY); c.rotate(leafy*.014*gust); c.translate(-PX, -PY); c.drawImage(plant, 0, 0); c.restore();
        c.drawImage(edgeCv, 0, 0);
        t.needsUpdate = true;
      }
      draw(0);
      return {tex:t, draw};
    })();
    const blinds2 = breeze.tex;
    const blinds2Old = (() => {
      const S = 1024, [cv, c] = canvas(S);
      c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.fillStyle = '#fff';
      const slatsN = 34; let y = 0;
      for (let i = 0; i < slatsN; i++){
        const pitch = S/slatsN * rnd(.9, 1.1), open = pitch * rnd(.42, .56);
        c.save(); c.filter = `blur(${rnd(2, 3.2)}px)`;
        if (i === 11 || i === 22){ c.translate(S/2, y + pitch*.5); c.rotate(i === 11 ? .018 : -.024); c.translate(-S/2, -(y + pitch*.5)); }
        if (i === 17){   // una varilla vencida: la rendija se abre hacia un lado
          c.beginPath(); c.moveTo(0, y + pitch*.46); c.lineTo(S, y + pitch*.46); c.lineTo(S, y + pitch*.46 + open); c.quadraticCurveTo(S*.6, y + pitch*.46 + open*1.9, 0, y + pitch*.46 + open*1.3); c.fill();
        } else c.fillRect(0, y + pitch*.46, S, open);
        c.restore(); y += pitch;
      }
      c.filter = 'blur(1.5px)'; c.fillStyle = '#000';   // los cordones de la escalera de la persiana
      for (const x of [S*.28, S*.71]) c.fillRect(x, 0, 3, S);
      // ficus elastica del lado de afuera: más lejos de la pared que la persiana, así que su sombra es más blanda
      c.save(); c.translate(S*.24, -S*.17); c.scale(1.1, 1.1); c.filter = "blur(4px)"; c.strokeStyle = "#000"; c.lineCap = "round";
      const leaf = (x, y, a, L, W) => {
        c.save(); c.translate(x, y); c.rotate(a);
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(W, -L*.15, W*.9, -L*.75, 0, -L); c.bezierCurveTo(-W*.9, -L*.75, -W, -L*.15, 0, 0); c.fill();
        c.restore();
      };
      c.lineWidth = 9; c.beginPath(); c.moveTo(S*.02, S*1.02); c.bezierCurveTo(S*.12, S*.8, S*.16, S*.62, S*.24, S*.5); c.stroke();
      c.lineWidth = 6; c.beginPath(); c.moveTo(S*.13, S*.74); c.bezierCurveTo(S*.2, S*.7, S*.3, S*.72, S*.36, S*.66); c.stroke();
      [[.24,.5,.5,150,52],[.2,.56,-.5,140,50],[.17,.64,.9,130,48],[.12,.72,-.9,135,46],[.36,.66,.3,140,50],[.31,.7,1.3,120,44],[.08,.84,1.1,125,44],[.26,.5,-.2,110,40]]
        .forEach(([x, y, a, L, W]) => leaf(S*x, S*y, a, L, W));
      c.restore();
      c.filter = 'none';
      c.save(); c.translate(S/2, S/2); c.scale(1, .82);   // mismo borde suave que la persiana original
      const fd = c.createRadialGradient(0, 0, S*.36, 0, 0, S*.5);
      fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(.5, 'rgba(0,0,0,.15)'); fd.addColorStop(1, 'rgba(0,0,0,1)');
      c.fillStyle = fd; c.fillRect(-S, -S, 2*S, 2*S); c.restore();
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
    })();

    /* ---------- luces nuevas ---------- */
    const coolFill = new THREE.DirectionalLight(0xa9bde4, 0); coolFill.position.set(95, 40, 70); scene.add(coolFill);
    const LAMP_POS = new THREE.Vector3(-48, 88, 34), LAMP_TGT = new THREE.Vector3(4, 8, 2), LAMP_ANG = .44;
    const lamp = new THREE.SpotLight(0xffa35a, 0, 0, LAMP_ANG, .9, 0);
    lamp.position.copy(LAMP_POS); lamp.target.position.copy(LAMP_TGT); lamp.visible = false;
    lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -.0003; lamp.shadow.normalBias = .04; lamp.shadow.radius = 5;
    lamp.shadow.camera.near = 20; lamp.shadow.camera.far = 300;
    scene.add(lamp, lamp.target);
    const lampMat = (() => {
      const c = new THREE.PerspectiveCamera(LAMP_ANG * 360/Math.PI, 1, 1, 1000);
      c.position.copy(LAMP_POS); c.lookAt(LAMP_TGT); c.updateMatrixWorld(); c.updateProjectionMatrix();
      return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    })();
    const lampCone = (() => {   // el aire del estudio hace visible el cono de la lámpara
      const L = LAMP_POS.distanceTo(LAMP_TGT) * 1.1, Rr = Math.tan(LAMP_ANG) * L;
      const g = new THREE.ConeGeometry(Rr, L, 64, 1, true); g.translate(0, -L/2, 0); g.rotateX(-Math.PI/2);
      const m = shaft.material.clone();
      Object.assign(m.uniforms, {uAmt:{value:0}, uColor:{value:new THREE.Color(1, .66, .36)}, uBlinds:{value:white}, uSunMat:{value:lampMat}, uOrigin:{value:LAMP_POS}, uLen:{value:L}});
      const mesh = new THREE.Mesh(g, m); mesh.position.copy(LAMP_POS); mesh.lookAt(LAMP_TGT); mesh.renderOrder = 5; mesh.visible = false;
      scene.add(mesh); fx.push(mesh); return mesh;
    })();
    const lampPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({color:new THREE.Color(0xffa35a).multiplyScalar(14), side:THREE.DoubleSide}));
    lampPanel.position.copy(LAMP_POS).normalize().multiplyScalar(80); lampPanel.lookAt(0, 0, 0); lampPanel.visible = false; ENV.scene.add(lampPanel);
    const moon = new THREE.Mesh(new THREE.PlaneGeometry(30, 50), new THREE.MeshBasicMaterial({color:new THREE.Color(0x7d93c4).multiplyScalar(1.4), side:THREE.DoubleSide}));
    moon.position.set(70, 30, -40); moon.lookAt(0, 10, 0); moon.visible = false; ENV.scene.add(moon);
    function pmremNow(){ const old = ENV.rt; ENV.rt = pmrem.fromScene(ENV.scene, 0); scene.environment = ENV.rt.texture; if (old) old.dispose(); ENV.k = -1; }

    /* ---------- terminación fotográfica: grano fino y viñeta ---------- */
    const film = document.createElement('div');
    film.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity .4s;' +
      'background:radial-gradient(ellipse 75% 70% at 50% 46%,transparent 55%,rgba(24,14,6,.14) 100%),' +
      `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.32'/%3E%3C/svg%3E");` +
      'mix-blend-mode:multiply';
    renderer.domElement.after(film);
    // fundido cruzado entre escenas: la última imagen de la escena que se va queda encima y se disuelve sobre la nueva
    // (debajo del grano, que sigue igual). Si se cambia otra vez a mitad del fundido, la foto lleva lo que se veía
    const veil = document.createElement('canvas');
    veil.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0';
    renderer.domElement.after(veil);
    const FADE = reduced ? 300 : 1100;
    let fadeA = 0, fadeRaf = 0, shiftT = 0;
    function snapScene(){
      const src = renderer.domElement, w = src.width, h = src.height, tmp = document.createElement('canvas');
      tmp.width = w; tmp.height = h;
      const c = tmp.getContext('2d');
      c.fillStyle = getComputedStyle(vp).backgroundColor; c.fillRect(0, 0, w, h);   // lo transparente, con el fondo de esa escena
      c.drawImage(src, 0, 0);
      if (fadeA > 0 && veil.width){ c.globalAlpha = fadeA; c.drawImage(veil, 0, 0, w, h); }
      veil.width = w; veil.height = h; veil.getContext('2d').drawImage(tmp, 0, 0);
      cancelAnimationFrame(fadeRaf); fadeA = 1; veil.style.opacity = 1;
      // la barra y los botones cambian de claro a oscuro al mismo ritmo
      document.documentElement.style.setProperty('--scene-fade', FADE + 'ms');
      document.documentElement.classList.add('scene-shift'); clearTimeout(shiftT);
      shiftT = setTimeout(() => document.documentElement.classList.remove('scene-shift'), FADE + 50);
    }
    function dissolve(){
      // el reloj arranca después del primer cuadro de la escena nueva, que puede tardar (sombras, reflejos)
      requestAnimationFrame(() => requestAnimationFrame(t0 => {
        (function step(now){
          const k = Math.min(1, Math.max(0, (now - t0)/FADE));
          fadeA = 1 - k*k*(3 - 2*k); veil.style.opacity = fadeA;
          if (k < 1) fadeRaf = requestAnimationFrame(step); else fadeA = 0;
        })(t0);
      }));
    }

    /* ---------- cámara propuesta: más lejos, más baja, lente más largo ---------- */
    const PROP_FOV = 22;
    const PROP_VIEWS = {tres:{p:[96, 58, 166], t:[0, 11, 0]}, frente:{p:[0, 46, 159], t:[0, 12, 0]}};
    let fovOverride = 0;
    // el lente largo de las escenas se adapta igual que el del configurador: en pantallas angostas se abre para que entre el sinte
    const sceneFov = () => camera.aspect >= BASE_ASPECT ? fovOverride : 2*Math.atan(Math.tan(fovOverride*Math.PI/360)*BASE_ASPECT/camera.aspect)*180/Math.PI;
    const keepFov = () => { if (fovOverride){ camera.fov = sceneFov(); camera.updateProjectionMatrix(); dirty = true; } };
    new ResizeObserver(keepFov).observe(vp); addEventListener('resize', () => setTimeout(keepFov, 0));

    const state = {scene:"estudio", prop:false, night:false, surface:"fresno", furniture:"soporte", wall:"cal", props:true};
    function reset(){
      renderer.toneMapping = D.tm; key.color.copy(D.keyCol); key.position.copy(D.keyPos);
      halo.angle = D.haloAng; halo.penumbra = D.haloPen; halo.target.position.copy(D.haloTgt); rim.position.copy(D.rimPos); rim.color.copy(D.rimCol);
      STAGE.light = D.light; STAGE.dark = D.dark; cyc.visible = true; room.visible = false; table.visible = false; if (routeCable) routeCable(null); desk.visible = false; stand.visible = false; props.visible = false; props.position.y = 0; props.userData.cable.visible = true; props.userData.hp.visible = true; mirror.visible = contact.visible = true; RM.plaster.color.set(WALLS.cal);
      contact2.visible = false; coolFill.intensity = 0; lamp.visible = false; lamp.intensity = 0; lampCone.visible = false;
      sun.map = blinds; ENV.win.material.map = blinds; shaft.material.uniforms.uBlinds.value = blinds;
      Object.assign(du, {}); du.uOrigin.value = D.dust.o; du.uDir.value = D.dust.d; du.uCos.value = D.dust.c; du.uSunMat.value = D.dust.m; du.uBlinds.value = blinds; du.uColor.value.copy(D.dust.col);
      lampPanel.visible = moon.visible = false; ENV.k = -1;
      lampGain = 1; mats.lamp.emissiveIntensity = lampLvl; film.style.opacity = 0;   // la luz piloto, como esté el POWER
      Object.keys(D.views).forEach(k => Object.assign(VIEWS[k], JSON.parse(JSON.stringify(D.views[k]))));
      fovOverride = 0; fitFov(); camera.updateProjectionMatrix();
      vp.style.backgroundColor = ''; state.night = false; holdRoom = false;
    }
    function theme(dark){ document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }
    function limits(golden, far){
      Object.assign(controls, golden
        ? {minAzimuthAngle:-.85, maxAzimuthAngle:.85, minDistance:60, maxDistance:far ? 210 : 140, minPolarAngle:Math.PI*.22, maxPolarAngle:Math.PI*.45, enablePan:false, zoomToCursor:false}
        : {minAzimuthAngle:-Infinity, maxAzimuthAngle:Infinity, minDistance:FREE_CAM.minDistance, maxDistance:FREE_CAM.maxDistance, minPolarAngle:0, maxPolarAngle:FREE_CAM.maxPolarAngle, enablePan:true, zoomToCursor:true});
    }
    function propCamera(){
      Object.keys(PROP_VIEWS).forEach(k => Object.assign(VIEWS[k], PROP_VIEWS[k]));
      fovOverride = PROP_FOV; keepFov();
    }
    function finishing(tm = THREE.ACESFilmicToneMapping){ renderer.toneMapping = tm; film.style.opacity = 1; }

    const SCENES = {
      estudio(prop){
        theme(false); mood = moodTo = 0; applyMood(0); limits(false); confettiGround(null);
        if (!prop) return;
        finishing(); propCamera();
        STAGE.light = "#ece4d8"; setStage(false); vp.style.backgroundColor = "#efe8de";
        key.color.set(0xfff0dc); key.intensity = 2.4; key.position.set(55, 82, 48);
        hemi.intensity = .6; hemi.color.set(0xfff2e4); hemi.groundColor.set(0xcdbfb0);
        fill.color.set(0xdbe5f6); fill.intensity = .45;
        halo.color.set(0xffd9ac); halo.intensity = 4.2; halo.angle = .5; halo.penumbra = 1; halo.target.position.set(0, 55, -95);
        contact2.visible = true; renderer.toneMappingExposure = 1.0;
      },
      dorada(prop){
        theme(false); mood = moodTo = 1; applyMood(1); limits(true, prop); confettiGround(null);
        if (!prop) return;
        finishing(AGX); propCamera();
        cyc.visible = false; room.visible = true; placeRoom(TABLE.back - 6, RM.oak, RM.plaster, TABLE.floorY, true); if (routeCable) routeCable(behindTable); applyDorada();
        sun.map = blinds2; ENV.win.material.map = blinds2; shaft.material.uniforms.uBlinds.value = blinds2; du.uBlinds.value = blinds2;
        hemi.color.set(0xa9b6cc); hemi.groundColor.set(0x6a4a30); hemi.intensity = .62;
        fill.intensity = .15; coolFill.intensity = .5;
        sun.intensity = 8.5; renderer.toneMappingExposure = 1.2;
        contact2.visible = true; vp.style.backgroundColor = '#2a2320';
        ENV.k = -1; rebuildEnv(1);
      },
      noche(){
        theme(true); mood = moodTo = 0; applyMood(0); limits(true, true); holdRoom = true;
        finishing(AGX); propCamera(); state.night = true;
        cyc.visible = false; room.visible = true; placeRoom(-80, RM.carpet, RM.slats, TABLE.floorY); if (routeCable) routeCable(behindTable);
        vp.style.backgroundColor = '#0d0a08';
        key.intensity = 0; fill.intensity = 0; bounce.intensity = 0;
        halo.color.set(0xff9a50); halo.intensity = 1.6; halo.angle = .6; halo.penumbra = 1; halo.target.position.set(0, 95, -80);   // luz rasante que sube por los listones
        hemi.intensity = .16; hemi.color.set(0xffd2a6); hemi.groundColor.set(0x140d08);
        rim.color.set(0x7d93c4); rim.intensity = .7; rim.position.set(85, 55, -95);
        lamp.visible = true; lamp.intensity = 7.5; lampCone.visible = true; lampCone.material.uniforms.uAmt.value = 3;
        dust.visible = false; du.uAmt.value = 0;   // de noche, sin partículas en el aire
        du.uOrigin.value = LAMP_POS; du.uDir.value = LAMP_TGT.clone().sub(LAMP_POS).normalize(); du.uCos.value = Math.cos(LAMP_ANG);
        du.uSunMat.value = lampMat; du.uBlinds.value = white; du.uColor.value.set(1, .74, .48);
        lampGain = 4.5/1.7; mats.lamp.emissiveIntensity = lampLvl*lampGain;   // encendida, la luz piloto se ve más en lo oscuro
        contact2.visible = true; renderer.toneMappingExposure = 1.1;
        ENV.studio.forEach(({m, base}) => m.material.color.copy(base).multiplyScalar(.04));
        ENV.domeMat.color.setScalar(.12); ENV.win.material.color.setScalar(0); lampPanel.visible = moon.visible = true; pmremNow();
        applyDorada(); contact2.visible = false;   // el mismo soporte cromado con los objetos en el piso
      }
    };
    function show(name, prop){
      state.scene = name; state.prop = name === 'noche' || name === 'dorada' ? true : prop;
      snapScene();
      reset(); SCENES[name](state.prop); lift(); goView('tres');
      dirty = true; ui(); dissolve();
    }
    // el polvo de la lámpara sigue flotando de noche
    let windAt = 0;
    (function tick(now){ requestAnimationFrame(tick);
      if (state.scene === "dorada" && state.prop && !reduced && now - windAt > 33){ windAt = now; breeze.draw(now/1000); fxDirty = true; }
    })(0);

    function ui(){}
    // arranca en la escena de la hora del lugar donde se abre la página (la elige el script de antes del título:
    // window.__scene). Para las fotos de la galería se pasa un momento a la luz neutra y después se vuelve a la escena
    const first = SCENES[window.__scene && window.__scene.name] ? window.__scene.name : 'estudio';
    // the Luz slider's hour of the day lifts or lowers the scene's own exposure a little (never in the gallery's photos)
    let baseExp = renderer.toneMappingExposure, dayK = dayGain(DAY_AT[LIGHTS.indexOf(first)]);
    function lift(){ baseExp = renderer.toneMappingExposure; renderer.toneMappingExposure = baseExp*dayK; }
    reset(); state.scene = first; state.prop = true; SCENES[first](true); lift();
    dayAt = LIGHTS.indexOf(first); dayRange.value = DAY_AT[dayAt]; showDay(+dayRange.value);
    return {
      show,
      neutral(){ reset(); renderer.toneMappingExposure = baseExp; mood = moodTo = 0; applyMood(0); },
      reapply(){ reset(); SCENES[state.scene](true); lift(); dirty = true; },
      day(k){ dayK = k; renderer.toneMappingExposure = baseExp*k; dirty = true; }
    };
  })();

  ZONE_KEYS.forEach(z => applyZone(z));
  setTexture(cfg.texture);
  setName('');   // the name board's badge carries no lettering
  els.loading.hidden = true; els.viewTools.hidden = false;
  // the shaders are compiled in parallel (KHR_parallel_shader_compile) before the first frame, instead of all at once
  // inside it: that first frame used to hold the page a quarter of a second (more on a phone) while the title came in.
  // The title card covers the view meanwhile. Without compileAsync, or if it fails or hangs, the first frame compiles
  // them as before
  Promise.race([renderer.compileAsync ? renderer.compileAsync(scene, camera).catch(() => {}) : null, new Promise(r => setTimeout(r, 4000))])
    .then(() => { warm = true; dirty = true; renderer.shadowMap.needsUpdate = true; });
  startIntro();
  // if the title is skipped before its time, start the flight right away
  INTRO.onEnd = () => { if (intro && intro.st > performance.now()) intro.st = performance.now(); };
  return {
    // the view is animating or in someone's hands (or was a moment ago): heavy side work should wait
    busy: () => !!intro || !!tween || !!down || !!grab || performance.now() - movedAt < 1500,
    apply(list){ list.forEach(z => applyZone(z)); dirty = true; },
    setAngle, setName, goView, compose, setMood,
    setTexture(T){ setTexture(T); patU.ink.value.set(inkFor(T, cfg.colors.cheeks)); },
  };
}

/* ================= collection ================= */
// The same page keeps its gallery in one of two places. On claude.ai, the artifact's own database: builds/<id> holds
// one version (name, who made it, its config, a thumbnail) and shots/<same id> its large picture. Anywhere else
// (GitHub Pages, Vercel), Supabase once SUPABASE is filled in: a builds table, and both pictures as JPEG files in the
// public "gallery" bucket. supabase/galeria.sql sets the project up; supabase/LEEME.md has the steps.
const SUPABASE = {url: 'https://xewmhcosltfdhdxzvfpg.supabase.co', key: 'sb_publishable_khX3l1GlY9LoJxzRVVEE0g_FHKlTg47'};   // Project URL and publishable (anon) key: public by design, the database rules guard the data
// Cloudflare Turnstile site key (public). Empty: no CAPTCHA. Filled: before its first save, a visitor gets a Turnstile
// token (an invisible check that only shows a challenge when Cloudflare is unsure) and Supabase verifies it when it
// opens the anonymous session. It goes with Supabase → Authentication → Attack Protection → CAPTCHA (Turnstile and its
// secret key): turn that on only once this is filled in and published, or nobody can save.
const TURNSTILE = '';
let turnstileReady = null;
function captchaToken(){
  if (!TURNSTILE) return Promise.resolve(undefined);
  turnstileReady = turnstileReady || new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => window.turnstile ? ok(window.turnstile) : ko(new Error('turnstile'));
    s.onerror = () => { turnstileReady = null; s.remove(); ko(new Error('turnstile')); };
    document.head.appendChild(s);
  });
  return turnstileReady.then(ts => new Promise((ok, ko) => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000';
    document.body.appendChild(box);
    let id = null;
    const end = f => v => { try { if (id !== null) ts.remove(id); } catch {} box.remove(); f(v); };
    const fail = end(() => ko(new Error('captcha')));
    id = ts.render(box, {sitekey: TURNSTILE, appearance: 'interaction-only', callback: end(ok),
      'error-callback': fail, 'timeout-callback': fail, 'expired-callback': fail});
  }));
}
let galleryDb = null, uid = null, isOwner = false, canWrite = null, docs = [], freshId = null;
// a picture is an inline JPEG, or an asset of this artifact (the gallery examples' photos are uploaded as assets)
const IMG_RE = /^(data:image\/jpeg;base64,[A-Za-z0-9+/=]+|\/_blob\/[A-Za-z0-9]+)$/;
const okImg = (s, max) => typeof s === 'string' && s.length < max && IMG_RE.test(s) ? s : null;
const who = d => d.author || t('anon');
function renderGallery(){
  els.empty.hidden = docs.length > 0;
  els.gallery.hidden = docs.length === 0;
  els.gallery.innerHTML = docs.map(d => {
    const x = d.x ? `<a class="xlink" href="https://x.com/${esc(d.x)}" target="_blank" rel="noopener noreferrer nofollow ugc" title="@${esc(d.x)}">@${esc(d.x)}</a>` : '';
    // the city as typed or, without one, the country's name; the flag goes before it
    const place = d.origin || countryName(d.cc);
    return `<article class="card${d.id === freshId ? ' fresh' : ''}" data-id="${esc(d.id)}">`+
      `<button type="button" class="card-open" data-act="view" aria-label="${esc(t('card.view', {a: who(d)}))}">`+
      `<div class="thumb">${d.thumb ? `<img src="${esc(d.thumb)}" alt="" loading="lazy">` : esc(t('card.noPreview'))}</div></button>`+
      `<div class="card-body"><p class="card-title"><span class="nm" title="${esc(who(d))}"><bdi>${esc(who(d))}</bdi></span>${x}</p>`+
      (place ? `<p class="card-meta">${d.cc ? flagHTML(d.cc) : ''}<span title="${esc(place)}"><bdi>${esc(place)}</bdi></span></p>` : '') + `</div></article>`;
  }).join('');
  if (viewer.open) syncViewer();
}
els.gallery.addEventListener('click', e => {
  const b = e.target.closest('[data-act="view"]'); if (!b) return;
  const i = docs.findIndex(x => x.id === b.closest('[data-id]').dataset.id);
  if (i >= 0) openViewer(i);
});

/* the viewer: one version large, with the arrows (and ← →) to walk the gallery */
const viewer = $('#viewer'), vImg = $('#vImg');
const bigCache = new Map();   // id -> large picture (data URL or address), or null when it has none
let vIndex = 0, vId = null;
async function bigShot(d){
  if (bigCache.has(d.id)) return bigCache.get(d.id);
  let url = null;
  try { url = await galleryDb.bigShot(d); } catch {}
  bigCache.set(d.id, url); return url;
}
function openViewer(i){ vIndex = i; renderViewer(); if (!viewer.open) viewer.showModal(); }
function syncViewer(){
  const i = docs.findIndex(x => x.id === vId);
  // the one on screen was deleted: show the one that took its place
  if (i < 0){ if (!docs.length){ viewer.close(); return; } vIndex = Math.min(vIndex, docs.length - 1); renderViewer(); return; }
  vIndex = i; renderViewer(false);
}
function renderViewer(reload = true){
  const d = docs[vIndex]; if (!d) return;
  const changed = d.id !== vId; vId = d.id;
  $('#vPos').textContent = t('v.pos', {i: vIndex + 1, n: docs.length});
  $('#vTitle').innerHTML = esc(who(d));
  // the city and the country's name (unless the city as typed already says it), after the flag
  const cn = countryName(d.cc), from = d.origin && cn && !d.origin.toLowerCase().includes(cn.toLowerCase()) ? d.origin + ', ' + cn : d.origin || cn;
  $('#vOriginRow').hidden = !from; $('#vOrigin').innerHTML = (d.cc ? flagHTML(d.cc) + ' ' : '') + esc(from);
  $('#vXRow').hidden = !d.x;
  const xa = $('#vX'); xa.textContent = d.x ? '@' + d.x : ''; if (d.x) xa.href = 'https://x.com/' + encodeURIComponent(d.x); else xa.removeAttribute('href');
  viewer.querySelector('[data-step="-1"]').disabled = vIndex === 0;
  viewer.querySelector('[data-step="1"]').disabled = vIndex >= docs.length - 1;
  if (changed) shareFor($('#vShare'), d.id, !!uid && d.uid === uid, bigCache.get(d.id) || d.thumb, credOf(d));
  if (!reload && !changed) return;
  // the thumbnail shows at once, softened; the large picture replaces it when it arrives
  vImg.alt = t('by', {a: who(d)});
  const cached = bigCache.get(d.id);
  vImg.src = cached || d.thumb || ''; vImg.classList.toggle('soft', !cached && !!d.thumb);
  if (!bigCache.has(d.id) && galleryDb) bigShot(d).then(url => {
    if (vId !== d.id) return;
    if (url){ vImg.src = url; shareFor($('#vShare'), d.id, !!uid && d.uid === uid, url, credOf(d)); }
    vImg.classList.remove('soft');
  });
  // warm up the neighbours so the arrows feel instant
  [docs[vIndex - 1], docs[vIndex + 1]].forEach(n => { if (n && galleryDb) bigShot(n); });
}
function stepViewer(dir){ const i = vIndex + dir; if (i >= 0 && i < docs.length){ vIndex = i; renderViewer(); } }
viewer.addEventListener('click', e => {
  if (e.target === viewer){ viewer.close(); return; }   // the backdrop
  const s = e.target.closest('[data-step]'); if (s){ stepViewer(+s.dataset.step); return; }
  const b = e.target.closest('[data-vact]'); if (b) viewerAction(b.dataset.vact, b);
});
$('#vClose').addEventListener('click', () => viewer.close());
viewer.addEventListener('keydown', e => {
  if (e.target.closest('input')) return;
  if (e.key === 'ArrowLeft'){ e.preventDefault(); stepViewer(-1); }
  else if (e.key === 'ArrowRight'){ e.preventDefault(); stepViewer(1); }
});
async function viewerAction(act, b){
  const d = docs[vIndex]; if (!d) return;
  if (act === 'open'){
    viewer.close();
    loadCfg(d.cfg);
    goTo('taller');
    setStatus(t('opened', {a: who(d)}));
  }
}

let saving = false;
els.save.addEventListener('click', async () => {
  if (!galleryDb || saving) return;
  const author = tidy(els.author.value).trim(), x = normX(els.xh.value);
  const cc = COUNTRY_SET.has(els.country.value) ? els.country.value : '', origin = cityCanon(els.origin.value, cc);
  els.origin.value = origin;
  if (!author){ setStatus(t('save.needName'), 'err'); els.author.focus(); return; }
  if (x === null){ $('#xField').classList.add('bad'); setStatus(t('save.badX'), 'err'); els.xh.focus(); return; }
  if (!view3d){ setStatus(t('save.wait3d'), 'err'); return; }
  els.xh.value = x;
  saving = true; els.save.disabled = true;
  const ps = $('#popStatus'); ps.textContent = ''; ps.className = 'status';   // "saving…" shows inside the button
  els.save.classList.add('busy'); els.save.textContent = t('save.saving');
  let big = null, thumb = null;
  try {
    const cv = shotCanvas(SHOT.w, SHOT.h);
    big = jpeg(cv, 240000) || jpeg(scaled(cv, 1280, 800), 240000);
    thumb = jpeg(scaled(cv, THUMB.w, THUMB.h), 48000, [.74, .66, .58, .5]);
  } catch {}
  const prevFresh = freshId;
  try {
    // the large picture goes first, so the version is complete the moment its card appears (if it fails the card still
    // has its thumbnail); the card is marked as new just before its own write, because the gallery redraws as soon as
    // the database has it
    const r = await galleryDb.save({author: author.slice(0,40), origin: origin.slice(0,40), cc, x, cfg: sanitizeCfg(cfg)}, big, thumb,
      (id, withBig) => { freshId = id; if (withBig) bigCache.set(id, big); });
    if (!r.big) big = null;
    setStatus(t('save.ok'), 'ok');
    setText($('#doneTitle'), 'save.okTitle');
    const img = new Image(); img.alt = ''; img.src = big || thumb || ''; img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover';
    $('#doneShot').replaceChildren(...(big || thumb ? [img] : []));
    shareFor($('#share'), r.id, true, big || thumb, {author: author.slice(0,40), cc, place: placeOf(origin.slice(0,40), cc)});
    $('#saveForm').hidden = true; $('#saveDone').hidden = false; $('#share a').focus();
  } catch (e){
    freshId = prevFresh;
    const code = e && e.code;
    if (code === 'invalid_argument'){ canWrite = false; setStatus(t('save.readonly'), 'err'); }
    else if (code === 'quota_exceeded') setStatus(t('save.full'), 'err');
    else if (code === 'too_many') setStatus(t('save.tooMany'), 'err');
    else setStatus(t('save.fail'), 'err');
  } finally { saving = false; els.save.disabled = canWrite === false; els.save.classList.remove('busy'); els.save.textContent = t('save.btn'); }
});
// the new card wears a ring for a few seconds when you go see it
function clearFresh(){ freshId = null; document.querySelectorAll('.card.fresh').forEach(c => c.classList.remove('fresh')); }
// sharing one version: the link opens the page on that version (LINK_V). Each network gets its own picture of it (below)
// with the text and the link; where a network cannot take the picture it takes the text and the link alone, and
// Instagram, which takes no text, gets it copied to paste. The same four networks show after saving (#share) and in the
// viewer (#vShare, marks only)
const SHARE_URL = window.claude ? 'https://claude.ai/artifact/SY91mVNvpuRg92aNwe9L2i' : location.origin + (window.__SEO && !window.__SEO.lang && window.I18N ? '/' + window.I18N.lang : location.pathname);
const shareLink = id => SHARE_URL + '?v=' + encodeURIComponent(id);
const shareState = new WeakMap();   // .share box -> {id, mine, author, cred, files}
$('#vShare').innerHTML = $('#share').innerHTML;
// the city and the country's name (unless the city as typed already says it)
const placeOf = (origin, cc) => { const cn = countryName(cc); return origin && cn && !origin.toLowerCase().includes(cn.toLowerCase()) ? origin + ', ' + cn : origin || cn; };
const credOf = d => ({author: who(d), cc: d.cc, place: placeOf(d.origin, d.cc)});
// One picture per network, all made from the gallery photo and signed with who made it and where from: WhatsApp and
// Telegram the photo as it is, X cut to 16:9, Instagram 4:5 for the feed with the photo across the middle, the frame
// carried on in the photo's own colors and the name below. They are ready before the tap (sharing a file has to
// happen right in the tap); if the photo cannot be drawn (another site's picture), every network takes it unsigned.
const SH_FONT = '"Inter",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif,"Noto Color Emoji"';
const loadPic = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
const blobOf = cv => new Promise(ok => cv.toBlob(ok, 'image/jpeg', .9));
const asFile = (b, tag) => b ? new File([b], `iconic-synth-${tag}.jpg`, {type: 'image/jpeg'}) : null;
const credLine = c => [c.cc ? flagOf(c.cc) : '', c.place].filter(Boolean).join('  ');
// the average color of the photo's top and bottom edges, to carry the frame on
function edgeColors(img){
  const c = document.createElement('canvas'); c.width = 24; c.height = 16;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, 24, 16);
  const row = y => { const d = x.getImageData(0, y, 24, 1).data; const s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4){ s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; } return s.map(v => Math.round(v / 24)); };
  return [row(0), row(15)];
}
const rgbaOf = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
// the signature over the photo: a dark rounded label in the bottom corner, the name and, under it, flag and place
function signChip(x, W, H, c){
  const s = Math.round(W * .019), pad = Math.round(s * .8), m = Math.round(W * .028), line = credLine(c), s2 = Math.round(s * .78);
  x.font = `600 ${s}px ${SH_FONT}`; const nw = x.measureText(c.author).width;
  x.font = `400 ${s2}px ${SH_FONT}`; const lw = line ? x.measureText(line).width : 0;
  const w = Math.min(W - 2 * m, Math.max(nw, lw) + 2 * pad), h = 2 * pad + s + (line ? Math.round(s * .45) + s2 : 0), top = H - m - h;
  x.fillStyle = 'rgba(12,12,14,.58)'; x.beginPath(); x.roundRect(m, top, w, h, Math.round(s * .7)); x.fill();
  x.textBaseline = 'top'; x.textAlign = 'left';
  x.fillStyle = '#fff'; x.font = `600 ${s}px ${SH_FONT}`; x.fillText(c.author, m + pad, top + pad, w - 2 * pad);
  if (line){ x.fillStyle = 'rgba(255,255,255,.78)'; x.font = `400 ${s2}px ${SH_FONT}`; x.fillText(line, m + pad, top + pad + s + Math.round(s * .45), w - 2 * pad); }
}
function sharePics(img, c){
  const iw = img.naturalWidth, ih = img.naturalHeight, out = {};
  // WhatsApp, Telegram: as it is (a thumbnail grows to a readable size)
  const k = Math.max(1, 1280 / iw), a = document.createElement('canvas'); a.width = Math.round(iw * k); a.height = Math.round(ih * k);
  let x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, a.width, a.height); signChip(x, a.width, a.height, c); out.wa = a;
  // X: 16:9, the photo's middle band
  const b = document.createElement('canvas'); b.width = 1600; b.height = 900; x = b.getContext('2d'); x.imageSmoothingQuality = 'high';
  const sh = Math.min(ih, iw * 9 / 16), sw = sh * 16 / 9; x.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, 1600, 900); signChip(x, 1600, 900, c); out.x = b;
  // Instagram: 4:5, the photo across, the frame in its edge colors with soft seams, the name centered below
  const g = document.createElement('canvas'), W = 1080, H = 1350; g.width = W; g.height = H; x = g.getContext('2d'); x.imageSmoothingQuality = 'high';
  const [top, bot] = edgeColors(img), ph = Math.round(W * ih / iw), py = Math.round((H - ph) / 2 - H * .05), f = Math.round(ph * .12);
  x.fillStyle = rgbaOf(top); x.fillRect(0, 0, W, py + ph / 2); x.fillStyle = rgbaOf(bot); x.fillRect(0, py + ph / 2, W, H);
  x.drawImage(img, 0, py, W, ph);
  let gr = x.createLinearGradient(0, py, 0, py + f); gr.addColorStop(0, rgbaOf(top)); gr.addColorStop(1, rgbaOf(top, 0)); x.fillStyle = gr; x.fillRect(0, py, W, f);
  gr = x.createLinearGradient(0, py + ph, 0, py + ph - f); gr.addColorStop(0, rgbaOf(bot)); gr.addColorStop(1, rgbaOf(bot, 0)); x.fillStyle = gr; x.fillRect(0, py + ph - f, W, f);
  const light = (.299 * bot[0] + .587 * bot[1] + .114 * bot[2]) / 255 > .55, ink = light ? [24, 24, 26] : [255, 255, 255];
  const line = credLine(c), ty = py + ph + Math.round((H - py - ph) * .3);
  x.textAlign = 'center'; x.textBaseline = 'top';
  x.fillStyle = rgbaOf(ink); x.font = `600 52px ${SH_FONT}`; x.fillText(c.author, W / 2, ty, W - 120);
  if (line){ x.fillStyle = rgbaOf(ink, .7); x.font = `400 34px ${SH_FONT}`; x.fillText(line, W / 2, ty + 72, W - 120); }
  out.ig = g;
  return out;
}
async function shareFiles(src, c){
  if (!src) return null;
  try {
    const img = await loadPic(src); await document.fonts.ready;
    const cv = sharePics(img, c), [wa, x, ig] = await Promise.all([blobOf(cv.wa), blobOf(cv.x), blobOf(cv.ig)]);
    const f = {wa: asFile(wa, 'whatsapp'), x: asFile(x, 'x'), ig: asFile(ig, 'instagram')}; f.tg = f.wa;
    if (f.wa && f.x && f.ig) return f;
  } catch {}
  try { const b = await (await fetch(src)).blob(), one = new File([b], 'iconic-synth.jpg', {type: 'image/jpeg'}); return {wa: one, tg: one, x: one, ig: one}; } catch { return null; }
}
function shareText(st){ return st.mine ? t('share.text') : t('share.textOf', {a: st.author}); }
function shareFor(box, id, mine, pic, cred){
  const st = {id, mine, author: cred.author || '', files: null};
  shareState.set(box, st);
  shareFiles(pic, cred).then(f => { if (shareState.get(box) === st) st.files = f; });
  fillShare(box);
}
function fillShare(box){
  const st = shareState.get(box); if (!st) return;
  const link = shareLink(st.id), text = shareText(st), u = encodeURIComponent(link), tx = encodeURIComponent(text);
  const href = {x: `https://x.com/intent/post?text=${tx}&url=${u}`, ig: 'https://www.instagram.com/',
    wa: `https://wa.me/?text=${encodeURIComponent(text + ' ' + link)}`, tg: `https://t.me/share/url?url=${u}&text=${tx}`};
  box.querySelectorAll('a[data-net]').forEach(a => { a.href = href[a.dataset.net]; const n = t('share.on', {n: a.textContent.trim()}); a.setAttribute('aria-label', n); a.title = n; });
}
// WhatsApp and Telegram, like Instagram, get the picture itself with the text and the link as its caption wherever the
// browser can hand files to other apps (the system sheet, with the app in it); where it cannot, or the page is not
// allowed to, they keep their link with the text alone
// X too on phones, where its app takes the picture; on a computer X keeps its post link (the system sheet has no X)
const FILE_NETS = new Set(['ig', 'wa', 'tg', ...(matchMedia('(pointer:coarse)').matches ? ['x'] : [])]);
const shareAllowed = !document.featurePolicy || document.featurePolicy.allowsFeature('web-share');
const copyShare = text => navigator.clipboard && navigator.clipboard.writeText(text).then(() => setStatus(t('share.copied'), 'ok'), () => {});
document.querySelectorAll('.share').forEach(box => box.addEventListener('click', e => {
  const a = e.target.closest('a[data-net]'), st = shareState.get(box); if (!a || !st) return;
  fillShare(box);
  const net = a.dataset.net; if (!FILE_NETS.has(net)) return;
  const text = shareText(st) + ' ' + shareLink(st.id), files = st.files && st.files[net] ? [st.files[net]] : [];
  if (shareAllowed && files.length && navigator.canShare && navigator.canShare({files, text})){
    e.preventDefault();
    navigator.share({files, text}).catch(err => {
      if (err && err.name === 'AbortError') return;
      if (net === 'ig') copyShare(text); else window.open(a.href, '_blank', 'noopener');
    });
  } else if (net === 'ig') copyShare(text);
}));

// one version as the gallery shows it, whichever database it came from; pics carries its pictures, already checked
function parseDoc(id, v, pics){
  const x = normX(v.x);
  return {id, author: tidy(v.author).trim().slice(0,40),
    origin: tidy(v.origin).trim().slice(0,40), example: v.example === true, cc: typeof v.cc === 'string' && COUNTRY_SET.has(v.cc) ? v.cc : '', x: x || '',
    cfg: sanitizeCfg(v.cfg), createdAt: typeof v.createdAt === 'number' ? v.createdAt : 0, uid: typeof v.uid === 'string' ? v.uid : null,
    thumb: null, ...pics};
}

// Each store answers the same five calls: watch(next, fail) delivers the newest 300 versions (next(list, confirmed)),
// save(row, big, thumb, before) writes one and calls before(id, withBig) right before its card goes in, remove(d),
// and bigShot(d) resolves the large picture or null.

// claude.ai: the artifact's database, live
async function claudeStore(){
  const [db, user] = await Promise.all(['db','user'].map(n => window.claude.use(n).catch(() => null)));
  if (user){
    try { uid = await user.id(); } catch {}
    try { isOwner = !!(await user.isOwner()); } catch {}
    try { canWrite = await user.can('data.write'); } catch { canWrite = null; }
  }
  if (!db) return null;
  const col = db.collection('builds'), shots = db.collection('shots');
  return {
    watch(next, fail){
      col.orderBy('createdAt', 'desc').limit(300).onSnapshot(snap => {
        next(snap.docs.filter(s => s.exists).map(s => { const v = s.data() || {}; return parseDoc(s.id, v, {thumb: okImg(v.thumb, 250000)}); }),
          !snap.metadata.fromCache);
      }, fail);
    },
    async save(row, big, thumb, before){
      const ref = col.doc();
      let withBig = false;
      if (big){ try { await shots.doc(ref.id).set({img: big, uid: uid || null, createdAt: Date.now()}); withBig = true; } catch {} }
      before(ref.id, withBig);
      try { await ref.set({...row, view: SHOT_VIEW, thumb, hasShot: withBig, createdAt: Date.now(), uid: uid || null, v: 4}); }
      catch (e){ if (withBig) shots.doc(ref.id).delete().catch(() => {}); throw e; }
      return {id: ref.id, big: withBig};
    },
    async remove(d){
      await col.doc(d.id).delete();
      shots.doc(d.id).delete().catch(() => {});
    },
    async get(id){
      const s = await col.doc(id).get();
      if (!s.exists) return null;
      const v = s.data() || {}; return parseDoc(s.id, v, {thumb: okImg(v.thumb, 250000)});
    },
    async bigShot(d){
      const s = await shots.doc(d.id).get();
      return s.exists ? okImg((s.data() || {}).img, 400000) : null;
    }
  };
}

// Supabase: anyone reads with the public key; saving opens an anonymous session (no sign-up) that this browser keeps,
// so whoever saved a version can delete it later. Admins (supabase/LEEME.md) can delete any.
async function supabaseStore(){
  const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm');
  const sb = createClient(SUPABASE.url, SUPABASE.key);
  const bucket = () => sb.storage.from('gallery');
  const PATH_RE = /^[A-Za-z0-9_-]{1,64}\/[A-Za-z0-9_-]{1,64}\.jpg$/;
  const okPath = p => typeof p === 'string' && PATH_RE.test(p);
  const pic = p => okPath(p) ? bucket().getPublicUrl(p).data.publicUrl : null;
  try {
    const {data} = await sb.auth.getSession();
    uid = (data.session && data.session.user && data.session.user.id) || null;
    if (uid){ const r = await sb.from('admins').select('uid').eq('uid', uid).maybeSingle(); isOwner = !!r.data; }
  } catch {}
  const me = async () => {
    if (uid) return uid;
    const captcha = await captchaToken();
    const {data, error} = await sb.auth.signInAnonymously(captcha ? {options: {captchaToken: captcha}} : undefined);
    if (error || !data.user) throw error || new Error('no session');
    return uid = data.user.id;
  };
  // no live feed: the list is read again after each change of this visitor's, and when the gallery or the tab comes
  // back into view (at most every 30 s)
  let onList = () => {}, onFail = () => {}, loaded = false, last = 0, busy = null;
  const refresh = () => busy || (busy = (async () => {
    last = Date.now();
    try {
      const {data, error} = await sb.from('builds').select('id,author,origin,cc,x,cfg,thumb_path,shot_path,example,created_at,uid')
        .order('created_at', {ascending: false}).limit(300);
      if (error) throw error;
      loaded = true;
      onList(data.map(r => parseDoc(String(r.id), {...r, createdAt: Date.parse(r.created_at) || 0},
        {thumb: pic(r.thumb_path), shot: pic(r.shot_path), files: [r.thumb_path, r.shot_path].filter(okPath)})), true);
    } catch (e){ if (!loaded) onFail(e); }
    finally { busy = null; }
  })());
  const again = () => { if (loaded && Date.now() - last > 30000) refresh(); };
  // after this visitor's own change: a read already under way may have started before it, so wait for it and read again
  const fresh = async () => { if (busy) await busy; return refresh(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
  track.addEventListener('scroll', () => { if (track.scrollLeft >= $('#taller').offsetWidth * .5) again(); }, {passive: true});
  return {
    watch(next, fail){ onList = next; onFail = fail; refresh(); },
    async get(id){
      const {data, error} = await sb.from('builds').select('id,author,origin,cc,x,cfg,thumb_path,shot_path,example,created_at,uid').eq('id', id).maybeSingle();
      if (error || !data) return null;
      return parseDoc(String(data.id), {...data, createdAt: Date.parse(data.created_at) || 0},
        {thumb: pic(data.thumb_path), shot: pic(data.shot_path), files: [data.thumb_path, data.shot_path].filter(okPath)});
    },
    async save(row, big, thumb, before){
      const who = await me(), id = crypto.randomUUID(), files = [];
      const put = async (name, dataUrl) => {
        const path = `${who}/${name}`;
        const {error} = await bucket().upload(path, await (await fetch(dataUrl)).blob(), {contentType: 'image/jpeg', cacheControl: '31536000', upsert: false});
        if (error) throw error;
        files.push(path); return path;
      };
      let shot = null;
      try {
        if (big){ try { shot = await put(id + '.jpg', big); } catch {} }
        const thumbPath = thumb ? await put(id + '-thumb.jpg', thumb) : null;
        before(id, !!shot);
        const {error} = await sb.from('builds').insert({id, ...row, shot_view: SHOT_VIEW, thumb_path: thumbPath, shot_path: shot});
        if (error) throw error;
      } catch (e){
        if (files.length) bucket().remove(files).catch(() => {});
        // more than 10 in an hour: the database says so in its own words (supabase/galeria.sql)
        throw /too_many/.test(String(e && e.message)) ? {code: 'too_many'} : e;
      }
      await fresh();
      return {id, big: !!shot};
    },
    async remove(d){
      // asking for the deleted row back tells a refusal (nothing deleted) from success
      const {data, error} = await sb.from('builds').delete().eq('id', d.id).select('id');
      if (error || !data || !data.length) throw error || new Error('not deleted');
      if (d.files.length) bucket().remove(d.files).catch(() => {});
      await fresh();
    },
    async bigShot(d){
      if (!d.shot) return null;
      const im = new Image(); im.src = d.shot;
      await im.decode();   // downloaded and ready, so the viewer swaps it in at once
      return d.shot;
    }
  };
}

const view3dReady = init3D().then(v => { view3d = v; return v; }, e => { showLoadError(t('err.start'), e); return null; });
view3dReady.then(() => { if (savePop.matches(':popover-open')) renderShotPreview(); });
// the panels' spheres and prints, once the 3D is on screen and its opening flight is over
view3dReady.then(() => setTimeout(trickleOrbs, 4500));
setTimeout(() => { if (!view3d && !els.loading.hidden && !els.loading.dataset.err) showLoadError(t('err.slow'), null); }, 20000);

async function bootCollection(){
  renderGallery();
  const onClaude = !!window.claude && typeof window.claude.use === 'function';
  if (!onClaude && !(SUPABASE.url && SUPABASE.key)){
    setStatus(t('gal.outside'));
    setHTML(els.empty, 'gal.down');   // not «no versions yet, save one»: saving is off too
    return;
  }
  galleryDb = await (onClaude ? claudeStore() : supabaseStore()).catch(() => null);
  if (!galleryDb){
    if (onClaude){ setStatus(t('gal.signin')); setHTML(els.empty, 'gal.unavail'); }
    else { setHTML(els.empty, 'gal.down'); els.empty.hidden = false; }   // Supabase's library didn't load
    return;
  }
  els.save.disabled = canWrite === false;
  if (canWrite === false) setStatus(t('gal.readonly'));
  const timer = setTimeout(() => { if (!docs.length) setHTML(els.empty, 'gal.slow'); }, 10000);
  galleryDb.watch((list, confirmed) => {
    if (confirmed) clearTimeout(timer);
    docs = list;
    if (!docs.length) setHTML(els.empty, 'gallery.empty');
    renderGallery();
    if (confirmed) openLinked();
  }, () => {
    clearTimeout(timer);
    setHTML(els.empty, 'gal.down');
    els.empty.hidden = false;
  });
}
// the version a shared link names: large in the viewer if it is among the ones the gallery shows; an older one is read
// on its own and opened in the editor; one that no longer exists leaves the gallery as it is
let linkDone = !LINK_V;
async function openLinked(){
  if (linkDone) return; linkDone = true;
  const i = docs.findIndex(x => x.id === LINK_V);
  if (i >= 0){ goTo('coleccion'); openViewer(i); return; }
  let d = null; try { d = await galleryDb.get(LINK_V); } catch {}
  if (d){ loadCfg(d.cfg); goTo('taller'); setStatus(t('opened', {a: who(d)})); }
}
bootCollection();
