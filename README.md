# Iconic Synths

**Español** · [English](README.en.md)

![El Minimoog Model D cambiando de acabado con cada nota](github/demo.gif)

**Un ícono · Infinitas versiones.** Configurador 3D del Minimoog Model D: eliges materiales, colores y tramas para cada pieza, lo tocas con el teclado de la compu y guardas tu versión en una galería compartida.

**En vivo: [iconicsynths.com](https://iconicsynths.com)**

## Cómo está hecho

- **Modelo 3D:** generado por código en Blender (`blender/model_d.py`, sin interfaz) a partir de medidas del instrumento original, y exportado a glTF.
- **Configurador:** una sola página HTML con [Three.js](https://threejs.org) 0.160; el sonido es un sintetizador hecho con Web Audio.
- **Galería:** las versiones guardadas van a [Supabase](https://supabase.com), protegidas con reglas de acceso por fila.
- **Sitio:** publicado en [Vercel](https://vercel.com) en 11 idiomas, con páginas para buscadores y asistentes de IA.

## Carpetas

| Ruta | Qué hay |
|---|---|
| `taller-model-d.html` | El configurador: la fuente de todo el sitio |
| `model-d.json` | El modelo 3D exportado desde Blender (glTF) |
| `blender/` | Script que genera el modelo, archivo `.blend` y vistas previas |
| `vercel/` | Scripts que arman el sitio, textos e imágenes para buscadores |
| `sitio/` | El sitio armado, listo para publicar (se genera, no se edita a mano) |
| `supabase/` | Base de datos de la galería y ejemplos iniciales |
| `pruebas/` | Experimentos de materiales, luz, escenas, música e íconos |
| `github/` | Script para subir cambios al repositorio y el GIF de este README |

Cada carpeta con pasos propios tiene su `LEEME.md`: [vercel](vercel/LEEME.md) y [supabase](supabase/LEEME.md).

## Probarlo en tu compu

Sirve la carpeta con cualquier servidor estático y abre `taller-model-d.html`:

```bash
ruby -run -e httpd . -p 8765
```

Las pruebas de `pruebas/` se abren igual, desde ese mismo servidor (cargan el modelo de la raíz).

El modelo se construye pieza por pieza desde el script de Blender. Para regenerarlo (deja `model-d.glb` en la carpeta indicada):

```bash
/Applications/Blender.app/Contents/MacOS/Blender --factory-startup -b --python blender/model_d.py -- <carpeta>
```

## Licencia

- **Código: [MIT](LICENSE).** Puedes usarlo, copiarlo y modificarlo, también en proyectos comerciales, manteniendo el aviso de copyright.
- **Modelo 3D, carpeta `blender/` e imágenes: todos los derechos reservados.** Puedes verlos y estudiarlos aquí; para usarlos en otro lugar hace falta permiso. El detalle de qué archivos son está en [LICENSE-ASSETS.md](LICENSE-ASSETS.md).

Moog y Minimoog son marcas de sus respectivos dueños. Este es un proyecto personal, sin relación con Moog Music.
