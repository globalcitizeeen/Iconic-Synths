# encoding: utf-8
# Arma las imágenes fijas del sitio con Chrome sin ventana: la tarjeta para redes (1200 × 630, una por idioma, con las
# dos frases de la portada) y los íconos (apple-touch-icon, 192, 512 y maskable). Quedan en vercel/seo/img/ y
# armar-sitio.sh las copia. Solo hace falta volver a correrlo si cambian las frases, la foto o el ícono:
#   ruby vercel/seo/armar-imagenes.rb            (todo)
#   ruby vercel/seo/armar-imagenes.rb --iconos   (solo los íconos, si cambió favicon.svg)
require 'fileutils'
require 'tmpdir'
require_relative 'textos'

Dir.chdir(File.expand_path('../..', __dir__))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
abort "No encuentro Chrome en #{CHROME}" unless File.exist?(CHROME)
OUT = File.expand_path('vercel/seo/img')
FileUtils.mkdir_p(OUT)
PHOTO = File.expand_path('vercel/seo/foto-original.jpg')   # captura del configurador (escena Estudio, sin placa)
ICON = File.read('vercel/favicon.svg')

def shot(html, png, w, h, transparent: false)
  Dir.mktmpdir do |dir|
    page = File.join(dir, 'p.html')
    File.write(page, html)
    args = [CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
            "--window-size=#{w},#{h}", '--virtual-time-budget=8000', '--allow-file-access-from-files', "--user-data-dir=#{dir}/u",
            "--screenshot=#{png}"]
    args << '--default-background-color=00000000' if transparent
    system(*args, "file://#{page}", out: File::NULL, err: File::NULL) or abort "Chrome falló con #{png}"
  end
end

def esc(s)
  s.gsub('&', '&amp;').gsub('<', '&lt;').gsub('>', '&gt;')
end

(ARGV.include?("--iconos") ? [] : LANGS).each do |l|   # con --iconos, solo los íconos
  a, b = T[l][:card]
  cjk = %w[ja zh].include?(l)
  html = <<~HTML
    <!doctype html><html lang="#{l}"><meta charset="utf-8">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@600&family=Instrument+Serif:ital@1&display=block">
    <style>
      html,body{margin:0;width:1200px;height:630px;overflow:hidden}
      body{background:#ebe8e4;font-family:Inter,sans-serif;color:#111113;position:relative}
      .photo{position:absolute;left:50%;top:44px;width:1100px;transform:translateX(-50%);
        -webkit-mask:radial-gradient(56% 58% at 50% 52%,#000 60%,transparent 100%);mask:radial-gradient(56% 58% at 50% 52%,#000 60%,transparent 100%)}
      .t{position:absolute;top:40px;left:0;right:0;text-align:center;z-index:1}
      .brand{font-weight:600;font-size:17px;letter-spacing:.32em;text-transform:uppercase;color:#55555c}
      h1{margin:12px 0 0;font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;
        font-size:#{cjk ? 54 : 64}px;line-height:1.05;letter-spacing:-.015em}
    </style>
    <div class="t"><div class="brand">Iconic Synths</div><h1#{l == 'ar' ? ' dir="rtl"' : ''}>#{esc(a)} · #{esc(b)}</h1></div>
    <img class="photo" src="file://#{PHOTO}" onload="const c=document.createElement('canvas');c.width=this.naturalWidth;c.height=this.naturalHeight;const x=c.getContext('2d');x.drawImage(this,0,0);const p=[[60,500],[1540,500],[800,60],[60,120],[1540,120]].map(([a,b])=>x.getImageData(a,b,1,1).data);const m=i=>Math.round(p.reduce((s,d)=>s+d[i],0)/p.length);document.body.style.background=`rgb(${m(0)},${m(1)},${m(2)})`">
  HTML
  png = File.join(OUT, "og-#{l}.png")
  shot(html, png, 1200, 630)
  system('sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '86', png, '--out', File.join(OUT, "og-#{l}.jpg"), out: File::NULL) or abort 'sips falló'
  File.delete(png)
  puts "og-#{l}.jpg"
end

square = ICON.sub(/ rx="7"/, '')                       # iOS redondea solo: sin esquinas propias
# maskable: fondo a sangre y el resto del dibujo achicado al 80 %, dentro de la zona segura de Android
m = square.match(%r{\A(<svg[^>]*>\s*<rect[^>]*/>)(.*)</svg>\s*\z}m) or abort 'favicon.svg ya no empieza con un <rect> de fondo'
bg, rest = m.captures
maskable = %(#{bg}<g transform="translate(16 16) scale(.8) translate(-16 -16)">#{rest}</g></svg>)
{['apple-touch-icon.png', 180] => square, ['icon-192.png', 192] => ICON, ['icon-512.png', 512] => ICON,
 ['icon-maskable-512.png', 512] => maskable}.each do |(name, size), svg|
  svg = svg.sub('<svg ', %(<svg width="#{size}" height="#{size}" ))
  shot(%(<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>#{svg}),
       File.join(OUT, name), size, size, transparent: true)
  puts name
end
