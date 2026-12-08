# encoding: utf-8
# Arma las páginas del sitio para buscadores y asistentes de IA, a partir de taller-model-d.html:
#   /            la página de siempre, que elige el idioma sola (x-default)
#   /es … /ar    la misma página fija en cada idioma, con su título, descripción, imagen y textos ya escritos en el HTML
#   /about/xx    qué es, qué se puede hacer y preguntas frecuentes, en texto (lo que leen Google y los asistentes)
#   robots.txt, sitemap.xml, llms.txt, llms-full.txt, manifest.webmanifest, 404.html y vercel.json
# Lo llama vercel/armar-sitio.sh con la dirección del sitio: ruby vercel/seo/armar-seo.rb https://dominio
require 'json'
require 'date'
require_relative 'textos'

Dir.chdir(File.expand_path('../..', __dir__))
SITE = (ARGV[0] || '').sub(%r{/+\z}, '')
abort 'Falta la dirección del sitio (https://…)' unless SITE.start_with?('https://')
OUT = 'sitio'
SRC = File.read('taller-model-d.html', encoding: 'utf-8')
TODAY = Date.today.iso8601
BRAND = 'Iconic Synths'

def esc(s)
  s.to_s.gsub('&', '&amp;').gsub('<', '&lt;').gsub('>', '&gt;').gsub('"', '&quot;')
end

def page_url(l)
  l ? "#{SITE}/#{l}" : "#{SITE}/"
end

def about_url(l)
  "#{SITE}/about/#{l}"
end

def hl(l)
  HREFLANG[l] || l
end

# ---------------------------------------------------------------------------------------------------------------
# Los textos de la interfaz, leídos del diccionario del configurador, para escribirlos ya en el HTML de cada idioma
# (los asistentes de IA leen el HTML sin correr JavaScript).

# lee un literal de JS simple (string entre comillas simples o dobles, o arrays de ellos) desde s[i]
def js_lit(s, i)
  i += 1 while s[i] =~ /\s/
  if s[i] == '['
    arr = []
    i += 1
    loop do
      i += 1 while s[i] =~ /[\s,]/
      if s[i] == ']'
        return [arr, i + 1]
      end
      v, i = js_lit(s, i)
      return [nil, i] if v.nil?
      arr << v
    end
  elsif s[i] == "'" || s[i] == '"'
    q = s[i]
    i += 1
    out = +''
    while s[i] != q
      return [nil, i] if s[i].nil? || s[i] == "\n"
      if s[i] == '\\'
        i += 1
        out << ({'n' => "\n", 't' => "\t"}[s[i]] || s[i])
      else
        out << s[i]
      end
      i += 1
    end
    [out, i + 1]
  else
    [nil, i]
  end
end

def js_pairs(block)
  h = {}
  block.scan(/(?<=[{\s,])'([\w.]+)':\s*/) do
    key = Regexp.last_match(1)
    v, = js_lit(block, Regexp.last_match.end(0))
    h[key] = v unless v.nil? || h.key?(key)
  end
  h
end

STR = {}
starts = []
SRC.scan(/^ {4}s: \{\n/) { starts << Regexp.last_match.end(0) }
order = []
starts.each_with_index do |st, k|
  block = SRC[st...(starts[k + 1] || SRC.index('const ES_NEUTRO', st) || SRC.size)]
  pairs = js_pairs(block)
  lang = {'Creá tu versión' => 'es', 'Make your own' => 'en', 'Crie sua versão' => 'pt', 'Своя версия' => 'ru',
          'カスタマイズ' => 'ja', 'Deine Version' => 'de', 'Crée ta version' => 'fr', 'La tua versione' => 'it',
          '定制你的版本' => 'zh', 'اصنع نسختك' => 'ar'}[pairs['tab.taller']]
  next unless lang
  order << lang
  STR[lang] = pairs
end
abort "No encontré el diccionario de los 10 idiomas (leí: #{order.join(' ')})" unless (LANGS - STR.keys).empty?
neutro = SRC[/const ES_NEUTRO = \{(.*?)\n  \};/m, 1] or abort 'No encontré ES_NEUTRO'
STR['es'].merge!(js_pairs("{\n" + neutro))

def t(l, key)
  v = STR[l][key]
  v = STR['es'][key] if v.nil?
  v
end

# escribe en el HTML los textos de la interfaz en el idioma l (lo mismo que hace apply() al cargar)
def prerender(html, l)
  html = html.gsub(/(<[a-z]+\b[^>]*\bdata-i18n="([\w.]+)"[^>]*>)([^<]*)(<)/) do
    v = t(l, Regexp.last_match(2))
    v.is_a?(String) ? "#{Regexp.last_match(1)}#{esc(v)}#{Regexp.last_match(4)}" : Regexp.last_match(0)
  end
  html = html.gsub(/<[a-z]+\b[^>]*\bdata-i18n-attr="([^"]+)"[^>]*>/) do
    tag = Regexp.last_match(0)
    Regexp.last_match(1).split(',').each do |pair|
      attr, key = pair.split(':').map(&:strip)
      v = t(l, key)
      next unless v.is_a?(String)
      tag = tag.sub(/(\s#{Regexp.escape(attr)}=")[^"]*(")/) { "#{Regexp.last_match(1)}#{esc(v)}#{Regexp.last_match(2)}" }
    end
    tag
  end
  # párrafos con marcas propias del diccionario (aviso legal, galería vacía): mismo contenido que pone apply()
  html = html.gsub(/(<(p|div)\b[^>]*\bdata-i18n-html="([\w.]+)"[^>]*>)(.*?)(<\/\2>)/m) do
    v = t(l, Regexp.last_match(3))
    v.is_a?(String) ? "#{Regexp.last_match(1)}#{v}#{Regexp.last_match(5)}" : Regexp.last_match(0)
  end
  # la frase de la portada, palabra por palabra como la arma apply()
  sub = t(l, 'intro.sub')
  if sub.is_a?(Array)
    sentences = sub.first.is_a?(Array) ? sub : [sub]
    gap = %w[ja zh].include?(l) ? '' : ' '
    i = -1
    spans = sentences.map { |ws| %(<span class="s">) + ws.map { |w| %(<span class="w" style="--i:#{i += 1}">#{esc(w)}</span>) }.join(gap) + '</span>' }.join(' ')
    label = sentences.map { |ws| ws.join(gap) }.join(', ')
    html = html.sub(/<h1 class="intro-sub"[^>]*>.*?<\/h1>/m) do
      %(<h1 class="intro-sub" aria-label="#{esc(label)}" data-i18n-words="intro.sub"#{l == 'ar' ? ' dir="rtl"' : ''}><span aria-hidden="true">#{spans}</span></h1>)
    end
  end
  html
end

# ---------------------------------------------------------------------------------------------------------------
# Datos estructurados (schema.org)

def org
  {'@type' => 'Organization', '@id' => "#{SITE}/#org", 'name' => BRAND, 'url' => "#{SITE}/",
   'logo' => {'@type' => 'ImageObject', 'url' => "#{SITE}/img/icon-512.png", 'width' => 512, 'height' => 512},
   'foundingLocation' => {'@type' => 'Place', 'name' => 'Buenos Aires, Argentina'}}
end

MINIMOOG = {'@type' => 'Thing', 'name' => 'Minimoog Model D', 'description' => 'Portable analog monophonic synthesizer introduced in 1970',
            'sameAs' => 'https://en.wikipedia.org/wiki/Minimoog'}.freeze

def app_graph(l)
  d = T[l || 'en']
  url = page_url(l)
  feats = d[:about][:can].map { |h, _| h }
  [
    {'@type' => 'WebSite', '@id' => "#{SITE}/#website", 'url' => "#{SITE}/", 'name' => BRAND,
     'inLanguage' => LANGS.map { |x| hl(x) }, 'publisher' => {'@id' => "#{SITE}/#org"}},
    org,
    {'@type' => 'WebApplication', '@id' => "#{SITE}/#app", 'name' => BRAND, 'url' => "#{SITE}/",
     'description' => d[:desc], 'applicationCategory' => 'DesignApplication', 'applicationSubCategory' => '3D product configurator',
     'operatingSystem' => 'Any', 'browserRequirements' => 'Requires JavaScript and WebGL',
     'inLanguage' => LANGS.map { |x| hl(x) }, 'isAccessibleForFree' => true,
     'offers' => {'@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'USD'},
     'image' => "#{SITE}/img/og-#{l || 'en'}.jpg", 'screenshot' => "#{SITE}/img/og-#{l || 'en'}.jpg",
     'featureList' => feats, 'about' => MINIMOOG, 'creator' => {'@id' => "#{SITE}/#org"}, 'publisher' => {'@id' => "#{SITE}/#org"}},
    {'@type' => 'WebPage', '@id' => "#{url}#webpage", 'url' => url, 'name' => d[:title], 'description' => d[:desc],
     'inLanguage' => hl(l || 'en'), 'isPartOf' => {'@id' => "#{SITE}/#website"}, 'mainEntity' => {'@id' => "#{SITE}/#app"},
     'primaryImageOfPage' => {'@type' => 'ImageObject', 'url' => "#{SITE}/img/og-#{l || 'en'}.jpg", 'width' => 1200, 'height' => 630},
     'about' => MINIMOOG, 'dateModified' => TODAY}
  ]
end

def ld(graph)
  json = JSON.generate({'@context' => 'https://schema.org', '@graph' => graph}).gsub('</', '<\/')
  %(<script type="application/ld+json">#{json}</script>)
end

# ---------------------------------------------------------------------------------------------------------------
# Cabecera común: título, descripción, idiomas, vista previa al compartir

def alternates(kind)
  links = LANGS.map { |x| %(<link rel="alternate" hreflang="#{hl(x)}" href="#{kind == :app ? page_url(x) : about_url(x)}">) }
  links << %(<link rel="alternate" hreflang="x-default" href="#{kind == :app ? page_url(nil) : about_url('en')}">)
  links.join("\n")
end

def social(l, title, desc, url, type = 'website')
  d = T[l]
  <<~HTML.chomp
    <meta property="og:type" content="#{type}">
    <meta property="og:site_name" content="#{BRAND}">
    <meta property="og:title" content="#{esc(title)}">
    <meta property="og:description" content="#{esc(desc)}">
    <meta property="og:url" content="#{url}">
    <meta property="og:image" content="#{SITE}/img/og-#{l}.jpg">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="#{esc(d[:alt])}">
    <meta property="og:locale" content="#{LOCALE[l]}">
    #{(LANGS - [l]).map { |x| %(<meta property="og:locale:alternate" content="#{LOCALE[x]}">) }.join("\n")}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="#{esc(title)}">
    <meta name="twitter:description" content="#{esc(desc)}">
    <meta name="twitter:image" content="#{SITE}/img/og-#{l}.jpg">
    <meta name="twitter:image:alt" content="#{esc(d[:alt])}">
  HTML
end

ICONS = <<~HTML.chomp
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/img/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <meta name="application-name" content="#{BRAND}">
  <meta name="apple-mobile-web-app-title" content="#{BRAND}">
HTML
ROBOTS = '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'

# Vercel Web Analytics, versión para HTML sin bundler del paquete @vercel/analytics (el script lo sirve Vercel)
ANALYTICS = <<~HTML.chomp
  <script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
  <script defer src="/_vercel/insights/script.js"></script>
HTML

# ---------------------------------------------------------------------------------------------------------------
# Páginas del configurador

# cambios de código, iguales en todas: el título sigue al idioma, el idioma fijo de cada página gana,
# y compartir desde / manda a la página del idioma en que se ve (así la vista previa sale en ese idioma)
base = SRC.dup
{
  "document.title = t('caption');" =>
    "document.title = (window.__SEO && window.__SEO.titles[lang]) || t('caption');",
  "(new URLSearchParams(location.search).get('lang') || '')" =>
    "((window.__SEO && window.__SEO.lang) || new URLSearchParams(location.search).get('lang') || '')",
  "location.origin + location.pathname;" =>
    "location.origin + (window.__SEO && !window.__SEO.lang && window.I18N ? '/' + window.I18N.lang : location.pathname);"
}.each do |from, to|
  n = base.scan(from).size
  abort "Esperaba encontrar una vez «#{from}» en taller-model-d.html y lo encontré #{n} veces" unless n == 1
  base = base.sub(from) { to }
end
base = base.sub(/\A\s*<!doctype html>\s*/i, '')
abort 'taller-model-d.html ya no empieza con <meta charset="utf-8"><title>…</title>' unless base =~ /\A<meta charset="utf-8">\n<title>[^<]*<\/title>\n/
# la pestaña, la vista previa al compartir y schema.org dicen solo la marca (pedido del 2026-12-08)
TITLES = LANGS.map { |x| [x, BRAND] }.to_h

def app_page(base, l)
  d = T[l || 'en']
  seo = {'lang' => l, 'titles' => TITLES}
  head = <<~HTML.chomp
    <!doctype html>
    <html lang="#{hl(l || 'en')}">
    <meta charset="utf-8">
    <title>#{BRAND}</title>
    <meta name="description" content="#{esc(d[:desc])}">
    <link rel="canonical" href="#{page_url(l)}">
    #{alternates(:app)}
    #{ROBOTS}
    <meta name="theme-color" content="#f2f2f4" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#0c0c0d" media="(prefers-color-scheme: dark)">
    #{ICONS}
    <link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt">
    #{social(l || 'en', d[:title], d[:desc], page_url(l))}
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
    #{ld(app_graph(l))}
    <script>window.__SEO=#{JSON.generate(seo)}</script>
    #{ANALYTICS}
  HTML
  body = base.sub(/\A<meta charset="utf-8">\n<title>[^<]*<\/title>\n/, '')
  body = prerender(body, l || 'en')
  head + "\n" + body
end

File.write("#{OUT}/index.html", app_page(base, nil))
LANGS.each { |l| File.write("#{OUT}/#{l}.html", app_page(base, l)) }

# ---------------------------------------------------------------------------------------------------------------
# Páginas «acerca», en texto, una por idioma

ABOUT_CSS = <<~CSS
  :root{--ink:#111113;--muted:#5d5d66;--line:#e6e4e0;--bg:#f7f6f4;--card:#fff;--wood:#7a4a2b;color-scheme:light}
  @media (prefers-color-scheme:dark){:root{--ink:#f4f4f5;--muted:#a3a3ad;--line:#2a2a2f;--bg:#0c0c0d;--card:#161618;color-scheme:dark}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Inter,-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
  a{color:inherit}
  header,main,footer{max-width:760px;margin:0 auto;padding:0 24px}
  header{display:flex;justify-content:space-between;align-items:center;padding-top:22px;padding-bottom:22px;gap:16px}
  .brand{display:flex;align-items:center;gap:10px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;font-size:13px;text-decoration:none}
  .brand img{width:26px;height:26px}
  nav[aria-label="breadcrumb"] ol{display:flex;gap:8px;list-style:none;margin:0;padding:0;font-size:14px;color:var(--muted)}
  nav[aria-label="breadcrumb"] li+li::before{content:"/";margin-inline-end:8px}
  h1{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;font-size:clamp(38px,6vw,56px);line-height:1.05;letter-spacing:-.015em;margin:28px 0 18px;text-wrap:balance}
  .lede{font-size:19px;color:var(--muted);margin:0 0 28px;text-wrap:pretty}
  figure{margin:0 0 32px}
  figure img{display:block;width:100%;height:auto;border-radius:18px;background:#ebe8e4}
  .cta{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 48px}
  .btn{display:inline-flex;align-items:center;min-height:46px;padding:0 22px;border-radius:999px;font-weight:600;font-size:15px;text-decoration:none;border:1px solid var(--line);background:var(--card)}
  .btn.primary{background:var(--ink);color:var(--bg);border-color:var(--ink)}
  h2{font-size:24px;letter-spacing:-.01em;margin:48px 0 18px}
  .can{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;list-style:none;margin:0;padding:0}
  .can li{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 18px 16px}
  .can h3{font-size:16px;margin:0 0 6px}
  .can p{margin:0;font-size:15px;color:var(--muted)}
  .faq h3{font-size:17px;margin:26px 0 6px}
  .faq p{margin:0;color:var(--muted)}
  footer{margin-top:64px;padding-top:24px;padding-bottom:48px;border-top:1px solid var(--line);font-size:14px;color:var(--muted)}
  footer ul{display:flex;flex-wrap:wrap;gap:6px 16px;list-style:none;margin:8px 0 20px;padding:0}
  footer a[aria-current]{font-weight:600;color:var(--ink);text-decoration:none}
  footer p{margin:4px 0}
CSS

def about_page(l)
  d = T[l]
  a = d[:about]
  url = about_url(l)
  graph = [
    {'@type' => 'AboutPage', '@id' => "#{url}#webpage", 'url' => url, 'name' => a[:title], 'description' => a[:desc],
     'inLanguage' => hl(l), 'isPartOf' => {'@id' => "#{SITE}/#website"}, 'about' => {'@id' => "#{SITE}/#app"},
     'primaryImageOfPage' => {'@type' => 'ImageObject', 'url' => "#{SITE}/img/og-#{l}.jpg", 'width' => 1200, 'height' => 630},
     'breadcrumb' => {'@id' => "#{url}#breadcrumb"}, 'dateModified' => TODAY},
    {'@type' => 'BreadcrumbList', '@id' => "#{url}#breadcrumb", 'itemListElement' => [
      {'@type' => 'ListItem', 'position' => 1, 'name' => BRAND, 'item' => page_url(l)},
      {'@type' => 'ListItem', 'position' => 2, 'name' => a[:crumb], 'item' => url}
    ]},
    {'@type' => 'FAQPage', '@id' => "#{url}#faq", 'url' => url, 'inLanguage' => hl(l),
     'mainEntity' => a[:faq].map { |q, r| {'@type' => 'Question', 'name' => q, 'acceptedAnswer' => {'@type' => 'Answer', 'text' => r}} }},
    {'@type' => 'WebSite', '@id' => "#{SITE}/#website", 'url' => "#{SITE}/", 'name' => BRAND},
    org,
    {'@type' => 'WebApplication', '@id' => "#{SITE}/#app", 'name' => BRAND, 'url' => page_url(l), 'description' => d[:desc],
     'applicationCategory' => 'DesignApplication', 'operatingSystem' => 'Any', 'isAccessibleForFree' => true,
     'offers' => {'@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'USD'}, 'about' => MINIMOOG,
     'featureList' => a[:can].map { |h, _| h }, 'image' => "#{SITE}/img/og-#{l}.jpg"}
  ]
  langs = LANGS.map do |x|
    cur = x == l ? ' aria-current="page"' : ''
    %(<li><a href="/about/#{x}" hreflang="#{hl(x)}" lang="#{hl(x)}"#{cur}>#{NAMES[x]}</a></li>)
  end.join
  <<~HTML
    <!doctype html>
    <html lang="#{hl(l)}"#{l == 'ar' ? ' dir="rtl"' : ''}>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>#{esc(a[:title])}</title>
    <meta name="description" content="#{esc(a[:desc])}">
    <link rel="canonical" href="#{url}">
    #{alternates(:about)}
    #{ROBOTS}
    <meta name="theme-color" content="#f7f6f4">
    #{ICONS}
    #{social(l, a[:title], a[:desc], url, 'article')}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Instrument+Serif:ital@1&display=swap">
    <style>
    #{ABOUT_CSS.chomp}
    </style>
    #{ANALYTICS}
    #{ld(graph)}
    <header>
      <a class="brand" href="/#{l}"><img src="/favicon.svg" alt="" width="26" height="26">#{BRAND}</a>
      <nav aria-label="breadcrumb"><ol><li><a href="/#{l}">#{BRAND}</a></li><li aria-current="page">#{esc(a[:crumb])}</li></ol></nav>
    </header>
    <main>
      <article>
        <h1>#{esc(a[:h1])}</h1>
        <p class="lede">#{esc(a[:lede])}</p>
        <figure><img src="/img/minimoog-model-d-3d.jpg" alt="#{esc(d[:alt])}" width="1400" height="875" fetchpriority="high"></figure>
        <p class="cta"><a class="btn primary" href="/#{l}">#{esc(a[:cta])}</a><a class="btn" href="/#{l}#coleccion">#{esc(a[:gallery])}</a></p>
        <section aria-labelledby="can">
          <h2 id="can">#{esc(a[:can_h])}</h2>
          <ul class="can">#{a[:can].map { |h, p| "<li><h3>#{esc(h)}</h3><p>#{esc(p)}</p></li>" }.join}</ul>
        </section>
        <section class="faq" aria-labelledby="faq">
          <h2 id="faq">#{esc(a[:faq_h])}</h2>
          #{a[:faq].map { |q, r| "<h3>#{esc(q)}</h3>\n      <p>#{esc(r)}</p>" }.join("\n      ")}
        </section>
      </article>
    </main>
    <footer>
      <p>#{esc(a[:langs])}</p>
      <ul>#{langs}</ul>
      <p>#{esc(a[:legal])}</p>
      <p>#{esc(a[:made])}</p>
    </footer>
  HTML
end

Dir.mkdir("#{OUT}/about") unless Dir.exist?("#{OUT}/about")
LANGS.each { |l| File.write("#{OUT}/about/#{l}.html", about_page(l)) }

# ---------------------------------------------------------------------------------------------------------------
# 404

File.write("#{OUT}/404.html", <<~HTML)
  <!doctype html>
  <html lang="en">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>#{BRAND} · 404</title>
  <meta name="robots" content="noindex">
  #{ANALYTICS}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Instrument+Serif:ital@1&display=swap">
  <style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2f2f4;color:#111113;font:16px/1.5 Inter,-apple-system,sans-serif;text-align:center;padding:24px}
  h1{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;font-size:56px;margin:0 0 8px}
  p{margin:0 0 24px;color:#5d5d66}
  a{display:inline-flex;align-items:center;min-height:44px;padding:0 22px;border-radius:999px;background:#111113;color:#fff;font-weight:600;text-decoration:none}
  </style>
  <main><h1>404</h1><p>This page doesn’t exist · Esta página no existe</p><a href="/">#{BRAND}</a></main>
HTML

# ---------------------------------------------------------------------------------------------------------------
# robots.txt: todos los buscadores y asistentes de IA son bienvenidos

ai_bots = %w[Googlebot Bingbot DuckDuckBot Applebot Applebot-Extended Google-Extended GPTBot OAI-SearchBot ChatGPT-User
             ClaudeBot Claude-SearchBot Claude-User anthropic-ai PerplexityBot Perplexity-User Meta-ExternalAgent
             Amazonbot MistralAI-User cohere-ai CCBot YandexBot Baiduspider]
File.write("#{OUT}/robots.txt", <<~TXT)
  # #{BRAND}: buscadores y asistentes de IA, bienvenidos. Search engines and AI assistants are welcome.
  User-agent: *
  Allow: /

  #{ai_bots.map { |b| "User-agent: #{b}" }.join("\n")}
  Allow: /

  Sitemap: #{SITE}/sitemap.xml
TXT

# ---------------------------------------------------------------------------------------------------------------
# sitemap.xml, con las versiones de cada idioma enlazadas entre sí

def url_entry(loc, alts, prio, img = nil)
  links = alts.map { |h, u| %(    <xhtml:link rel="alternate" hreflang="#{h}" href="#{u}"/>) }.join("\n")
  image = img ? "\n    <image:image><image:loc>#{img}</image:loc></image:image>" : ''
  "  <url>\n    <loc>#{loc}</loc>\n    <lastmod>#{TODAY}</lastmod>\n    <priority>#{prio}</priority>\n#{links}#{image}\n  </url>"
end

app_alts = LANGS.map { |x| [hl(x), page_url(x)] } + [['x-default', page_url(nil)]]
about_alts = LANGS.map { |x| [hl(x), about_url(x)] } + [['x-default', about_url('en')]]
entries = [url_entry(page_url(nil), app_alts, '1.0', "#{SITE}/img/og-en.jpg")]
entries += LANGS.map { |l| url_entry(page_url(l), app_alts, '0.9', "#{SITE}/img/og-#{l}.jpg") }
entries += LANGS.map { |l| url_entry(about_url(l), about_alts, '0.7', "#{SITE}/img/minimoog-model-d-3d.jpg") }
File.write("#{OUT}/sitemap.xml", <<~XML)
  <?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  #{entries.join("\n")}
  </urlset>
XML

# ---------------------------------------------------------------------------------------------------------------
# llms.txt (índice para asistentes de IA, formato llmstxt.org) y llms-full.txt (todo el contenido en texto)

en = T['en']
File.write("#{OUT}/llms.txt", <<~MD)
  # #{BRAND}

  > #{en[:about][:lede]}

  #{BRAND} is free, needs no account and works in any modern browser with WebGL, in 10 languages (#{LANGS.map { |x| NAMES[x] }.join(', ')}). It is an independent fan project made in Buenos Aires, Argentina, and is not affiliated with Moog Music Inc.; Minimoog and Model D are trademarks of Moog Music Inc.

  ## Configurator

  #{(['en'] + (LANGS - ['en'])).map { |x| "- [#{T[x][:title]}](#{page_url(x)}): #{T[x][:desc]}" }.join("\n")}

  ## About

  #{(['en'] + (LANGS - ['en'])).map { |x| "- [#{T[x][:about][:title]}](#{about_url(x)}): #{T[x][:about][:desc]}" }.join("\n")}

  ## Optional

  - [Full text for language models](#{SITE}/llms-full.txt): everything above in plain text, with the FAQ in English and Spanish
MD

def full_section(l)
  a = T[l][:about]
  <<~MD
    ## #{a[:h1]}

    #{a[:lede]}

    ### #{a[:can_h]}

    #{a[:can].map { |h, p| "- **#{h}**: #{p}" }.join("\n")}

    ### #{a[:faq_h]}

    #{a[:faq].map { |q, r| "**#{q}**\n#{r}" }.join("\n\n")}

    #{a[:legal]} #{a[:made]}.

    - #{a[:cta]}: #{page_url(l)}
    - #{a[:crumb]}: #{about_url(l)}
  MD
end

File.write("#{OUT}/llms-full.txt", <<~MD)
  # #{BRAND}

  > #{en[:desc]}

  - Website: #{SITE}/
  - Price: free, no account needed
  - Platform: web browser with JavaScript and WebGL (desktop, tablet, phone)
  - Languages: #{LANGS.map { |x| "#{NAMES[x]} (#{page_url(x)})" }.join(', ')}
  - Subject: the Minimoog Model D, the portable analog synthesizer introduced in 1970
  - Made in: Buenos Aires, Argentina
  - Affiliation: independent fan project, not affiliated with Moog Music Inc.

  #{full_section('en')}
  #{full_section('es')}
MD

# ---------------------------------------------------------------------------------------------------------------
# manifest.webmanifest

File.write("#{OUT}/manifest.webmanifest", JSON.pretty_generate(
  'name' => BRAND, 'short_name' => BRAND, 'description' => en[:desc], 'lang' => 'en', 'start_url' => '/',
  'scope' => '/', 'display' => 'standalone', 'background_color' => '#f2f2f4', 'theme_color' => '#f2f2f4',
  'categories' => %w[music design entertainment],
  'icons' => [
    {'src' => '/img/icon-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'},
    {'src' => '/img/icon-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'},
    {'src' => '/img/icon-maskable-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable'}
  ],
  'screenshots' => [{'src' => '/img/og-en.jpg', 'sizes' => '1200x630', 'type' => 'image/jpeg', 'form_factor' => 'wide'}]
) + "\n")

# ---------------------------------------------------------------------------------------------------------------
# vercel.json: direcciones sin .html, caché y cabeceras

File.write("#{OUT}/vercel.json", JSON.pretty_generate(
  'cleanUrls' => true,
  'trailingSlash' => false,
  'headers' => [
    {'source' => '/(.*)', 'headers' => [
      {'key' => 'X-Content-Type-Options', 'value' => 'nosniff'},
      {'key' => 'Referrer-Policy', 'value' => 'strict-origin-when-cross-origin'}
    ]},
    {'source' => '/model-d.json', 'headers' => [{'key' => 'Cache-Control', 'value' => 'public, max-age=0, must-revalidate'}]},
    {'source' => '/img/(.*)', 'headers' => [{'key' => 'Cache-Control', 'value' => 'public, max-age=604800, stale-while-revalidate=86400'}]},
    {'source' => '/(llms.txt|llms-full.txt|robots.txt)', 'headers' => [{'key' => 'Content-Type', 'value' => 'text/plain; charset=utf-8'}]},
    {'source' => '/manifest.webmanifest', 'headers' => [{'key' => 'Content-Type', 'value' => 'application/manifest+json; charset=utf-8'}]}
  ]
) + "\n")

puts "SEO: #{LANGS.size} idiomas + /, #{LANGS.size} páginas acerca, robots, sitemap, llms, manifest, 404 y vercel.json para #{SITE}"
