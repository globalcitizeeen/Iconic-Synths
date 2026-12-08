# Achica model-d.json para el sitio (KHR_mesh_quantization), sin tocar la forma:
#   ruby vercel/comprimir-modelo.rb model-d.json sitio/model-d.json
# - las normales pasan de 3 floats (12 bytes) a 3 bytes con signo normalizados (4 con el relleno)
# - las UV pasan de 2 floats (8 bytes) a 2 enteros de 16 bits normalizados (4 bytes) cuando caen en [0, 1]
# - las posiciones quedan en float: la página suelda vértices y arma las perillas y teclas con ellas
# El cargador de three.js (GLTFLoader) entiende esta extensión sin agregados, y getX/getY de three devuelven los
# valores ya normalizados, así que el código de la página que recorre la geometría sigue igual.
require 'json'
require 'base64'

src, dst = ARGV
abort 'uso: ruby vercel/comprimir-modelo.rb origen.json destino.json' unless src && dst

j = JSON.parse(File.read(src))
bufs = j['buffers'] || []
abort 'esperaba un solo buffer embebido en base64' unless bufs.size == 1 && bufs[0]['uri'].to_s.start_with?('data:')
if (j['extensionsUsed'] || []).include?('KHR_mesh_quantization')
  File.write(dst, File.read(src)); puts "#{dst}: ya estaba comprimido"; exit
end
bin = Base64.decode64(bufs[0]['uri'].split(',', 2)[1])
acc, views = j['accessors'], j['bufferViews']

FLOAT, BYTE, USHORT = 5126, 5120, 5123
SIZES = {'SCALAR' => 1, 'VEC2' => 2, 'VEC3' => 3, 'VEC4' => 4}

def floats(bin, view, a)
  off = (view['byteOffset'] || 0) + (a['byteOffset'] || 0)
  n = a['count'] * SIZES[a['type']]
  stride = view['byteStride']
  abort 'no esperaba datos intercalados' if stride && stride != SIZES[a['type']] * 4
  bin.byteslice(off, n * 4).unpack('e*')
end

# qué hacer con cada accessor: nil = dejarlo como está
plan = {}
j['meshes'].each do |m|
  m['primitives'].each do |p|
    if (i = p['attributes']['NORMAL']) && acc[i]['componentType'] == FLOAT
      plan[i] = :normal
    end
    if (i = p['attributes']['TEXCOORD_0']) && acc[i]['componentType'] == FLOAT
      v = floats(bin, views[acc[i]['bufferView']], acc[i])
      plan[i] = :uv if v.all? { |x| x >= 0 && x <= 1 }
    end
  end
end
uses = Hash.new(0)
acc.each { |a| uses[a['bufferView']] += 1 if a['bufferView'] }
plan.keys.each { |i| abort 'un bufferView compartido: no lo sé reescribir' if uses[acc[i]['bufferView']] > 1 }

out = String.new(encoding: Encoding::BINARY)
pad4 = -> { out << ("\0" * ((4 - out.bytesize % 4) % 4)) }
new_views = []
view_of = {}
acc.each_with_index { |a, i| view_of[a['bufferView']] = i if a['bufferView'] }
views.each_with_index do |v, vi|
  pad4.call
  start = out.bytesize
  i = view_of[vi]
  case i && plan[i]
  when :normal
    a = acc[i]
    data = floats(bin, v, a).each_slice(3).map do |x, y, z|
      l = Math.sqrt(x * x + y * y + z * z); l = 1 if l == 0
      [x / l, y / l, z / l].map { |c| (c * 127).round.clamp(-127, 127) } + [0]
    end.flatten.pack('c*')
    out << data
    a['componentType'] = BYTE; a['normalized'] = true; a.delete('min'); a.delete('max')
    new_views << v.merge('byteOffset' => start, 'byteLength' => data.bytesize, 'byteStride' => 4)
  when :uv
    a = acc[i]
    data = floats(bin, v, a).map { |c| (c * 65535).round.clamp(0, 65535) }.pack('v*')
    out << data
    a['componentType'] = USHORT; a['normalized'] = true; a.delete('min'); a.delete('max')
    new_views << v.merge('byteOffset' => start, 'byteLength' => data.bytesize)
  else
    out << bin.byteslice(v['byteOffset'] || 0, v['byteLength'])
    new_views << v.merge('byteOffset' => start)
  end
end
pad4.call
j['bufferViews'] = new_views
bufs[0]['byteLength'] = out.bytesize
bufs[0]['uri'] = 'data:application/octet-stream;base64,' + Base64.strict_encode64(out)
j['extensionsUsed'] = ((j['extensionsUsed'] || []) + ['KHR_mesh_quantization']).uniq
j['extensionsRequired'] = ((j['extensionsRequired'] || []) + ['KHR_mesh_quantization']).uniq
File.write(dst, JSON.generate(j))
puts format('%s: geometría %d KB → %d KB (%d normales y %d UV comprimidas)', dst, bin.bytesize / 1024, out.bytesize / 1024,
            plan.count { |_, k| k == :normal }, plan.count { |_, k| k == :uv })
