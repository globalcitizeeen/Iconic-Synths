# Publicar en Vercel

El proyecto entero está en el repositorio público de GitHub [globalcitizeeen/Iconic-Synths](https://github.com/globalcitizeeen/Iconic-Synths), y Vercel publica la carpeta `sitio/` de ese repositorio. Los cambios se suben a la rama `develop`; Vercel publica producción desde `main`, cuando un pull request pasa develop a main.

## 1. Armar el sitio

Desde la carpeta del proyecto:

```bash
bash vercel/armar-sitio.sh
```

Deja en `sitio/` todo lo que se publica: el configurador (en `/`, que elige el idioma solo, y fijo en cada idioma: `/es`, `/en`, …), las páginas «acerca» (`/about/es`, …), `model-d.json`, íconos, imágenes para redes y los archivos para buscadores (ver «Buscadores y asistentes de IA» más abajo). Si `const SUPABASE` está vacío, avisa: el sitio anda, pero la galería no guarda (ver [supabase/LEEME.md](../supabase/LEEME.md), pasos 1 a 5).

Para probarlo antes de subirlo, sirve esa carpeta con cualquier servidor estático: `ruby -run -e httpd sitio -p 8766`.

## 2. Subirlo a GitHub

El script sube los cambios con la herramienta oficial de GitHub ([`gh`](https://cli.github.com), con la sesión iniciada) y su API, sin necesidad de git:

```bash
ruby github/subir.rb "Qué cambió"
```

Sube solo los archivos de Iconic Synths que cambiaron (la lista `PROYECTO`, arriba del script; respeta `.gitignore`), borra del repositorio los que ya no están en la carpeta y deja todo en un commit nuevo en `develop`. Lo que esté en la carpeta fuera de esa lista no se sube nunca. Un archivo nuevo del proyecto fuera de esas rutas hay que sumarlo a `PROYECTO`. Si la sesión de `gh` vence: `gh auth login --web`.

## 3. Conectarlo a Vercel (una sola vez)

1. En [vercel.com](https://vercel.com), cuenta con el plan **Hobby** (gratis), entrando con GitHub.
2. **Add New → Project** e **Import** del repositorio **Iconic-Synths**. Si no aparece en la lista, toca **Adjust GitHub App Permissions** y súmalo.
3. **Framework Preset: Other**. En **Root Directory** toca **Edit** y elige **sitio**. Sin comando de build. **Deploy**.
4. En un minuto queda publicado en una dirección `*.vercel.app` de prueba.

## 4. Dominio

El dominio es **iconicsynths.com**, comprado en Vercel (DNS de Vercel). Ya está en `SITIO_URL` de `vercel/armar-sitio.sh`: los enlaces canónicos, el sitemap y las vistas previas apuntan ahí.

**Project → Settings → Domains → Add**: `iconicsynths.com`, y también `www.iconicsynths.com` redirigiendo (308) a `iconicsynths.com`.

Como el dominio está en la misma cuenta de Vercel, el certificado (https) y el DNS los pone Vercel solo. Si algún día cambia el dominio, cambia `SITIO_URL` y vuelve a armar y subir el sitio.

## Actualizar el sitio

1. `bash vercel/armar-sitio.sh`
2. `ruby github/subir.rb "Qué cambió"`
3. Vercel publica la versión nueva en un minuto.

Cada subida publica lo que haya en `sitio/` en ese momento: arma el sitio solo cuando el configurador esté listo para publicarse.

## Carga rápida (lo hace el armado solo)

`taller-model-d.html` sigue siendo un solo archivo, que funciona también como artifact. Al final del armado, `vercel/optimizar-sitio.rb` cambia solo lo que se publica en `sitio/`:

- **Modelo:** `model-d.json` pasa a `model-d.<hash>.glb`, comprimido con meshopt **sin pérdida** (`vercel/modelo-glb.mjs`, con Node; el codificador de meshoptimizer, MIT, está copiado en `vercel/lib/`). Los vértices, normales e índices quedan idénticos: el script lo comprueba al terminar y corta si algo no coincide.
- **JS del visor:** es igual en las 11 páginas, así que sale a `assets/app.<hash>.js`. Se baja una sola vez para todos los idiomas, y el navegador guarda el código compilado para la próxima visita.
- **Ciudades del campo «Ciudad»:** salen a `assets/cities.<hash>.json` (180 KB que antes iban en cada página). Se piden unos segundos después de cargar, o al usar el campo si eso pasa antes.
- **Fuente del título de apertura:** en la fuente va dentro de la página (Instrument Serif itálica, Latin, 16 KB, licencia OFL). El armado la saca a `assets/intro-serif.<hash>.woff2` y la precarga desde el head, así el título no espera a Google Fonts.
- **Caché:** `vercel.json` les da caché de un año. El hash cambia con el contenido, así que nunca se sirve una versión vieja.

Si un cambio en el configurador hace que algún reemplazo no encuentre su texto, el armado avisa y corta, igual que `armar-seo.rb`. Necesita Node además de Ruby.

## Buscadores y asistentes de IA

`vercel/armar-sitio.sh` llama a `vercel/seo/armar-seo.rb`, que arma desde `taller-model-d.html`:

- **Una página por idioma** (`/es`, `/en`, `/pt`, `/fr`, `/it`, `/de`, `/ru`, `/ja`, `/zh`, `/ar`): el mismo configurador con el idioma fijo, su título, descripción, imagen para redes y los textos de la interfaz ya escritos en el HTML. `/` sigue eligiendo el idioma solo y es la versión `x-default`. Todas se enlazan entre sí con `hreflang`. Al compartir desde `/`, el link va a la página del idioma en que se ve, para que la vista previa salga en ese idioma.
- **Páginas «acerca»** (`/about/es`, …): qué es, qué se puede hacer y preguntas frecuentes, en texto. Es lo que leen Google y los asistentes de IA, que no ven el 3D. Nadie las enlaza todavía desde el configurador: se encuentran por el sitemap y `llms.txt`.
- **Datos estructurados** (schema.org): WebSite, Organization, WebApplication gratuita sobre el Minimoog (enlazado a Wikipedia) y WebPage; en «acerca», AboutPage, FAQPage y BreadcrumbList.
- `robots.txt` (todos los buscadores y asistentes de IA, bienvenidos), `sitemap.xml` (con idiomas e imágenes), `llms.txt` y `llms-full.txt` (resumen y texto completo para modelos de lenguaje), `manifest.webmanifest`, `404.html` y `vercel.json` (direcciones sin `.html`, caché y cabeceras).

Los textos (títulos, descripciones, «acerca» y preguntas frecuentes, en los 10 idiomas) están en `vercel/seo/textos.rb`. En español van con tú, porque `/es` la ve gente de todas partes; el configurador usa vos en Argentina y Uruguay.

Las imágenes fijas (tarjeta para redes de 1200 × 630 por idioma, foto del sinte e íconos) están en `vercel/seo/img/`. Si cambian las frases de la portada, la foto o el ícono: `ruby vercel/seo/armar-imagenes.rb` (usa Chrome sin ventana). La foto, `vercel/seo/foto-original.jpg`, es una captura del configurador en la escena Estudio.

Si `armar-seo.rb` corta con un aviso, es que cambió en `taller-model-d.html` alguna de las líneas que toca (el título de la pestaña, el idioma pedido por `?lang` o el link para compartir): hay que actualizar esas búsquedas en el script.

Después de publicar con dominio propio:

1. [Google Search Console](https://search.google.com/search-console): agregar el dominio y enviar `https://dominio/sitemap.xml`.
2. [Bing Webmaster Tools](https://www.bing.com/webmasters): importar desde Search Console (Bing alimenta también a ChatGPT y a otros asistentes).
3. Probar una página en la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results) y la vista previa al compartir en [opengraph.xyz](https://www.opengraph.xyz).
