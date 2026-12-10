# Iconic Synths

[Español](README.md) · **English**

![The Minimoog Model D changing finish with every note](github/demo.gif)

**One icon · Infinite versions.** A 3D configurator for the Minimoog Model D: pick materials, colors and patterns for every part, play it with your computer keyboard and save your version to a shared gallery.

**Live: [iconicsynths.com](https://iconicsynths.com)**

## How it's built

- **3D model:** generated from code in Blender (`blender/model_d.py`, run headless) from the original instrument's measurements, and exported to glTF.
- **Configurator:** a single HTML page with [Three.js](https://threejs.org) 0.160; the sound is a synthesizer built with Web Audio.
- **Gallery:** saved versions go to [Supabase](https://supabase.com), protected by row-level security rules.
- **Site:** published on [Vercel](https://vercel.com) in 11 languages, with pages for search engines and AI assistants.

## Folders

| Path | What's inside |
|---|---|
| `taller-model-d.html` | The configurator: the source of the whole site |
| `model-d.json` | The 3D model exported from Blender (glTF) |
| `blender/` | Script that generates the model, `.blend` file and previews |
| `vercel/` | Scripts that build the site, copy and images for search engines |
| `sitio/` | The built site, ready to publish (generated, not edited by hand) |
| `supabase/` | Gallery database and starter examples |
| `pruebas/` | Experiments with materials, lighting, scenes, music and icons |
| `github/` | Script that uploads changes to the repository, and this README's GIF |

Folders with their own steps have a `LEEME.md` (in Spanish): [vercel](vercel/LEEME.md) and [supabase](supabase/LEEME.md).

## Run it locally

Serve the folder with any static server and open `taller-model-d.html`:

```bash
ruby -run -e httpd . -p 8765
```

The experiments in `pruebas/` open the same way, from that same server (they load the model from the root).

The model is built part by part by the Blender script. To regenerate it (it writes `model-d.glb` to the given folder):

```bash
/Applications/Blender.app/Contents/MacOS/Blender --factory-startup -b --python blender/model_d.py -- <folder>
```

## License

- **Code: [MIT](LICENSE).** You can use, copy and modify it, including in commercial projects, as long as you keep the copyright notice.
- **3D model, the `blender/` folder and images: all rights reserved.** You can view and study them here; using them elsewhere requires permission. The exact list of files is in [LICENSE-ASSETS.md](LICENSE-ASSETS.md).

Moog and Minimoog are trademarks of their respective owners. This is a personal project, not affiliated with Moog Music.
