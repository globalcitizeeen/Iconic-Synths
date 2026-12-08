#!/bin/bash
# Arma la carpeta sitio/ para subir a Vercel, desde taller-model-d.html:
#   el configurador en / (elige el idioma solo) y fijo en cada idioma (/es, /en, …), páginas «acerca» en texto
#   (/about/es, …), model-d.json, ícono, imágenes para redes, robots.txt, sitemap.xml, llms.txt, manifest,
#   404 y vercel.json. Los textos para buscadores están en vercel/seo/textos.rb.
# Se corre desde la carpeta del proyecto: bash vercel/armar-sitio.sh
#
# Dirección del sitio: va en el enlace canónico, el sitemap y las vistas previas al compartir.
# Cuando haya dominio propio, cambiala acá (o: SITIO_URL=https://dominio bash vercel/armar-sitio.sh).
SITIO_URL="${SITIO_URL:-https://iconic-synths.vercel.app}"

set -euo pipefail
cd "$(dirname "$0")/.."

src=taller-model-d.html
out=sitio

rm -rf "$out"
mkdir -p "$out/img"

cp model-d.json "$out/"
cp vercel/favicon.svg "$out/"
cp vercel/seo/img/og-*.jpg vercel/seo/img/minimoog-model-d-3d.jpg vercel/seo/img/icon-*.png "$out/img/"
cp vercel/seo/img/apple-touch-icon.png "$out/"

# las páginas y los archivos para buscadores (si el configurador cambió de forma que no los puede armar, avisa y corta)
ruby vercel/seo/armar-seo.rb "$SITIO_URL"

if grep -qF "const SUPABASE = {url: ''" "$src"; then
  echo "Ojo: const SUPABASE está vacío. Publicado así, la galería no guarda versiones (ver supabase/LEEME.md)."
fi

echo "Listo: $out/ ($(du -sh "$out" | cut -f1)) para $SITIO_URL"
find "$out" -type f | sort | sed "s#^$out/##"
