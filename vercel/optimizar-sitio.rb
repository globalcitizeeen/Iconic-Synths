# Optimiza sitio/ para producción, después de que vercel/seo/armar-seo.rb arma las páginas.
# La fuente (taller-model-d.html) sigue siendo un solo archivo que funciona como artifact; esto solo cambia lo que
# se publica en Vercel:
#   - el modelo pasa a model-d.<hash>.glb: comprimido con meshopt SIN PÉRDIDA (vercel/modelo-glb.mjs, con Node)
#   - el JS del visor, idéntico en las 11 páginas, sale a assets/app.<hash>.js: se baja una vez para todos los idiomas,
#     y el navegador guarda el código compilado
#   - la lista de ciudades (180 KB por página) sale a assets/cities.<hash>.json y se pide cuando hace falta
#   - la fuente del título de apertura (dentro de la página en la fuente, en base64) sale a assets/intro-serif.<hash>.woff2,
#     precargada desde el head
#   - vercel.json: esos archivos con caché de un año. El hash cambia con el contenido, así que nunca se sirve uno viejo
# Si el configurador cambió de forma que algún reemplazo no encuentra su texto, avisa y corta (como armar-seo.rb).
# Lo llama vercel/armar-sitio.sh. A mano: ruby vercel/optimizar-sitio.rb
require 'json'
require 'digest'
require 'fileutils'

Dir.chdir(File.expand_path('..', __dir__))
OUT = 'sitio'
hash8 = ->(data) { Digest::SHA256.hexdigest(data)[0, 8] }
def once!(s, from, to, donde)
  n = s.scan(from).size
  abort "optimizar-sitio: esperaba encontrar una vez «#{from.lines.first.strip[0, 90]}» en #{donde} y lo encontré #{n} veces" unless n == 1
  s.sub(from) { to }
end

# 1. el modelo
abort "optimizar-sitio: falta #{OUT}/model-d.json" unless File.exist?("#{OUT}/model-d.json")
tmp = "#{OUT}/model-d.tmp.glb"
system('node', 'vercel/modelo-glb.mjs', "#{OUT}/model-d.json", tmp) or abort 'optimizar-sitio: no se pudo armar el .glb (¿está Node instalado?)'
model = "model-d.#{hash8.(File.binread(tmp))}.glb"
Dir.glob("#{OUT}/model-d.*.glb").each { |f| File.delete(f) unless f == tmp }
File.rename(tmp, "#{OUT}/#{model}")

# 2. las páginas del configurador: las que traen el visor
MOD = %r{<script type="module">\n?(.*?)</script>}m
CITY = %r{<script type="application/json" id="cityData">(.*?)</script>\n?}m
pages = Dir.glob("#{OUT}/*.html").select { |f| File.read(f, encoding: 'utf-8').include?('<script type="module">') }.sort
abort 'optimizar-sitio: no encontré páginas con el visor' if pages.empty?
texts = pages.map { |f| [f, File.read(f, encoding: 'utf-8')] }.to_h
mods = texts.values.map { |s| s.scan(MOD) }
cities = texts.values.map { |s| s.scan(CITY) }
abort 'optimizar-sitio: cada página tiene que tener un solo módulo y una sola lista de ciudades' unless (mods + cities).all? { |m| m.size == 1 }
abort 'optimizar-sitio: el JS del visor no es igual en todas las páginas' unless mods.map(&:first).uniq.size == 1
abort 'optimizar-sitio: la lista de ciudades no es igual en todas las páginas' unless cities.map(&:first).uniq.size == 1
app = mods[0][0][0]
city = cities[0][0][0]

FileUtils.rm_rf("#{OUT}/assets"); FileUtils.mkdir_p("#{OUT}/assets")
city_name = "cities.#{hash8.(city)}.json"
File.write("#{OUT}/assets/#{city_name}", city)

FONT = %r{url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)}
fonts = texts.values.map { |s| s.scan(FONT) }
abort 'optimizar-sitio: cada página tiene que traer una sola vez la fuente del título' unless fonts.all? { |m| m.size == 1 }
abort 'optimizar-sitio: la fuente del título no es igual en todas las páginas' unless fonts.map(&:first).uniq.size == 1
font_bin = fonts[0][0][0].unpack1('m0')
font_name = "intro-serif.#{hash8.(font_bin)}.woff2"
File.binwrite("#{OUT}/assets/#{font_name}", font_bin)

# 3. el JS del visor: el modelo .glb y las ciudades desde su archivo
app = once!(app, <<'FROM', <<'TO'.gsub('__MODEL__', model), 'el JS del visor (loadModel)')
async function loadModel(loader, url){
  // always ask the server whether the model changed: a cached copy of an older build would put the old controls
  // under the current legend
  // the request the page head started early (once): if it failed, ask again here
  const early = url === 'model-d.json' && window.__model; window.__model = null;
  const res = (early && await early) || await fetch(url, {cache: 'no-cache'});
  if (!res.ok) throw new Error(`HTTP ${res.status} al pedir ${url}`);
  const json = await res.json();
FROM
// (site build) the model's file name carries a hash of its contents, so every new build is a new name and the file
// can be cached for good. The .glb is meshopt-compressed, losslessly (vercel/modelo-glb.mjs)
const MODEL_URL = '__MODEL__';
async function loadModel(loader, url){
  // the request the page head started early (once): if it failed, ask again here
  const early = url === MODEL_URL && window.__model; window.__model = null;
  const res = (early && await early) || await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} al pedir ${url}`);
  if (url.endsWith('.glb')) return loader.parseAsync(await res.arrayBuffer(), '');
  const json = await res.json();
TO
app = once!(app, <<'FROM', <<'TO', 'el JS del visor (GLTFLoader)')
    const {GLTFLoader} = await import('three/addons/loaders/GLTFLoader.js');
    gltf = await loadModel(new GLTFLoader(), 'model-d.json');
FROM
    const [{GLTFLoader}, {MeshoptDecoder}] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')
    ]);
    gltf = await loadModel(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), MODEL_URL);
TO
app = once!(app, <<'FROM', <<'TO'.gsub('__CITIES__', city_name), 'el JS del visor (ciudades)')
function loadCities(){
  if (cityByCc) return;
  let o = null; try { o = JSON.parse(document.getElementById('cityData').textContent); } catch {}
  cityByCc = new Map(o && typeof o === 'object' ? Object.entries(o).filter(([cc, v]) => cc.length === 2 && typeof v === 'string') : []);
}
function citiesOf(cc){
  loadCities();
  let v = cityByCc.get(cc);
FROM
// (site build) the cities are a file of their own, cached for good, instead of 180 KB inside every page: fetched a few
// seconds after the page loads, or the first time the field is used if that comes first
const CITIES_URL = '/assets/__CITIES__';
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
TO
app_name = "app.#{hash8.(app)}.js"
File.write("#{OUT}/assets/#{app_name}", app)

# 4. las páginas: el head pide el .glb, el decodificador y el JS del visor; el módulo y las ciudades salen
HEAD_FROM = %q{<script>window.__model = fetch('model-d.json', {cache: 'no-cache', priority: 'high'}).then(}
HEAD_TO = %Q{<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js">\n} +
          %Q{<link rel="modulepreload" href="/assets/#{app_name}">\n} +
          %Q{<script>window.__model = fetch('#{model}', {priority: 'high'}).then(}
FONT_LINK = %Q{<link rel="preconnect" href="https://fonts.googleapis.com">}
texts.each do |f, s|
  s = once!(s, HEAD_FROM, HEAD_TO, f)
  s = s.sub(FONT) { "url(/assets/#{font_name})" }
  s = once!(s, FONT_LINK, %Q{<link rel="preload" href="/assets/#{font_name}" as="font" type="font/woff2" crossorigin>\n#{FONT_LINK}}, f)
  s = s.sub(MOD) { %Q{<script type="module" src="/assets/#{app_name}"></script>} }
  s = s.sub(CITY) { '' }
  File.write(f, s)
end

# 5. vercel.json: lo que lleva hash, con caché de un año
vj = JSON.parse(File.read("#{OUT}/vercel.json"))
vj['headers'].reject! { |h| ['/model-d.(.*).glb', '/assets/(.*)'].include?(h['source']) }
vj['headers'] += [
  {'source' => '/model-d.(.*).glb', 'headers' => [{'key' => 'Cache-Control', 'value' => 'public, max-age=31536000, immutable'},
                                                  {'key' => 'Content-Type', 'value' => 'model/gltf-binary'}]},
  {'source' => '/assets/(.*)', 'headers' => [{'key' => 'Cache-Control', 'value' => 'public, max-age=31536000, immutable'}]}
]
File.write("#{OUT}/vercel.json", JSON.pretty_generate(vj) + "\n")

kb = ->(f) { "#{(File.size(f) / 1024.0).round} KB" }
puts "optimizar-sitio: #{model} (#{kb.("#{OUT}/#{model}")}), assets/#{app_name} (#{kb.("#{OUT}/assets/#{app_name}")}), " \
     "assets/#{city_name} (#{kb.("#{OUT}/assets/#{city_name}")}), assets/#{font_name} (#{kb.("#{OUT}/assets/#{font_name}")}); #{pages.size} páginas, ahora de ~#{kb.(pages.first)} cada una"
