# Publicar en Vercel

El proyecto entero está en el repositorio público de GitHub [globalcitizeeen/Iconic-Synths](https://github.com/globalcitizeeen/Iconic-Synths), y Vercel publica la carpeta `sitio/` de ese repositorio. Los cambios se suben a la rama `develop`; Vercel publica producción desde `main`, cuando un pull request pasa develop a main.

## 1. Armar el sitio

Desde la carpeta del proyecto:

```bash
bash vercel/armar-sitio.sh
```

Deja en `sitio/` todo lo que se publica: el configurador (en `/`, que elige el idioma solo, y fijo en cada idioma: `/es`, `/en`, …), las páginas «acerca» (`/about/es`, …), `model-d.json`, íconos, imágenes para redes y los archivos para buscadores (ver «Buscadores y asistentes de IA» más abajo). Si `const SUPABASE` está vacío, avisa: el sitio anda, pero la galería no guarda (ver [supabase/LEEME.md](../supabase/LEEME.md), pasos 1 a 5).

Para probarlo antes de subirlo: en Claude, la vista previa «sitio» de `.claude/launch.json` sirve esa carpeta.

## 2. Subirlo a GitHub

Esta Mac no tiene git. Se sube con la herramienta oficial de GitHub (`gh`, en `~/.local/bin`, ya conectada a la cuenta) y un script:

```bash
ruby github/subir.rb "Qué cambió"
```

Sube solo los archivos de Iconic Synths que cambiaron (la lista `PROYECTO`, arriba del script; respeta `.gitignore`), borra del repositorio los que ya no están en la carpeta y deja todo en un commit nuevo en `develop`. Los otros proyectos de la carpeta (Cuarto90, Paisajes, arilara.xyz, 90s-room, video y los demás modelos de `blender/`) no se suben nunca: este repositorio es público. Un archivo nuevo de Iconic Synths fuera de esas rutas hay que sumarlo a `PROYECTO`. Si la sesión de `gh` se venciera: `~/.local/bin/gh auth login --web`.

## 3. Conectarlo a Vercel (una sola vez)

1. En [vercel.com](https://vercel.com), cuenta con el plan **Hobby** (gratis), entrando con GitHub.
2. **Add New → Project** e **Import** del repositorio **Iconic-Synths**. Si **Iconic-Synths** no aparece en la lista, tocá **Adjust GitHub App Permissions** y sumalo: hoy la app de Vercel en GitHub solo ve Random-world y arilara.xyz.
3. **Framework Preset: Other**. En **Root Directory** tocá **Edit** y elegí **sitio**. Sin comando de build. **Deploy**.
4. En un minuto queda publicado en una dirección `*.vercel.app` de prueba.

## 4. Dominio

El dominio es **iconicsynths.com**, comprado en Vercel (DNS de Vercel). Ya está en `SITIO_URL` de `vercel/armar-sitio.sh`: los enlaces canónicos, el sitemap y las vistas previas apuntan ahí.

**Project → Settings → Domains → Add**: `iconicsynths.com`, y también `www.iconicsynths.com` redirigiendo (308) a `iconicsynths.com`.

Como el dominio está en la misma cuenta de Vercel, el certificado (https) y el DNS los pone Vercel solo. Si algún día cambia el dominio, cambiá `SITIO_URL` y volvé a armar y subir el sitio.

## Actualizar el sitio

1. `bash vercel/armar-sitio.sh`
2. `ruby github/subir.rb "Qué cambió"`
3. Vercel publica la versión nueva en un minuto.

Cada subida publica lo que haya en `sitio/` en ese momento: si otra sesión está a mitad de un cambio en el configurador, esperá a que termine antes de armar el sitio y subirlo.

## Buscadores y asistentes de IA

`vercel/armar-sitio.sh` llama a `vercel/seo/armar-seo.rb`, que arma desde `taller-model-d.html`:

- **Una página por idioma** (`/es`, `/en`, `/pt`, `/fr`, `/it`, `/de`, `/ru`, `/ja`, `/zh`, `/ar`): el mismo configurador con el idioma fijo, su título, descripción, imagen para redes y los textos de la interfaz ya escritos en el HTML. `/` sigue eligiendo el idioma solo y es la versión `x-default`. Todas se enlazan entre sí con `hreflang`. Al compartir desde `/`, el link va a la página del idioma en que se ve, para que la vista previa salga en ese idioma.
- **Páginas «acerca»** (`/about/es`, …): qué es, qué se puede hacer y preguntas frecuentes, en texto. Es lo que leen Google y los asistentes de IA, que no ven el 3D. Nadie las enlaza todavía desde el configurador: se encuentran por el sitemap y `llms.txt`.
- **Datos estructurados** (schema.org): WebSite, Organization, WebApplication gratuita sobre el Minimoog (enlazado a Wikipedia) y WebPage; en «acerca», AboutPage, FAQPage y BreadcrumbList.
- `robots.txt` (todos los buscadores y asistentes de IA, bienvenidos), `sitemap.xml` (con idiomas e imágenes), `llms.txt` y `llms-full.txt` (resumen y texto completo para modelos de lenguaje), `manifest.webmanifest`, `404.html` y `vercel.json` (direcciones sin `.html`, caché y cabeceras).

Los textos (títulos, descripciones, «acerca» y preguntas frecuentes, en los 10 idiomas) están en `vercel/seo/textos.rb`. En español van con tú, porque `/es` la ve gente de todas partes; el configurador sigue pasando a vos en Argentina y Uruguay.

Las imágenes fijas (tarjeta para redes de 1200 × 630 por idioma, foto del sinte e íconos) están en `vercel/seo/img/`. Si cambian las frases de la portada, la foto o el ícono: `ruby vercel/seo/armar-imagenes.rb` (usa Chrome sin ventana). La foto, `vercel/seo/foto-original.jpg`, es una captura del configurador en la escena Estudio.

Si `armar-seo.rb` corta con un aviso, es que cambió en `taller-model-d.html` alguna de las líneas que toca (el título de la pestaña, el idioma pedido por `?lang` o el link para compartir): hay que actualizar esas búsquedas en el script.

Después de publicar con dominio propio:

1. [Google Search Console](https://search.google.com/search-console): agregar el dominio y enviar `https://dominio/sitemap.xml`.
2. [Bing Webmaster Tools](https://www.bing.com/webmasters): importar desde Search Console (Bing alimenta también a ChatGPT y a otros asistentes).
3. Probar una página en la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results) y la vista previa al compartir en [opengraph.xyz](https://www.opengraph.xyz).
