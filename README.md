# Sojan Philip — Director Portfolio (Film Strip Scroll)

A one-page portfolio where scrolling rolls a 35mm film strip. Each frame is a project; clicking one opens a fullscreen player with the logline and credits.

Plain HTML/CSS/JS, no build step.

## Preview locally
```bash
cd digital_portfolio
python3 -m http.server 8000
# open http://localhost:8000
```
(Opening `index.html` directly also works, but YouTube/Vimeo embeds behave better over http.)

## Editing content: only touch `js/projects.js`
- **PROFILE**: name, tagline, bio, director's statement, awards, email, social links, CV path, portrait.
- **PROJECTS**: one `{ ... }` block per film. Copy a block to add a film; the order in the list is the order on the reel.
  - `still`: put images in `assets/stills/` (16:10 or 16:9, about 1600px wide, JPG/WebP).
  - `preview`: optional short muted `.mp4` (3–6s, under 2MB) that plays when someone hovers over the frame.
  - `video`: a YouTube or Vimeo link, or a path to an `.mp4`. Leave it `""` to show "Coming Soon".

> The sample videos are free open-source films (Blender Foundation) used as stand-ins. The stills and portrait are placeholders. Replace all of them with your own work.

## Behaviour
| Screen | Reel |
|---|---|
| Desktop | Pinned; vertical scroll moves the strip sideways. ← → keys step through frames. |
| Mobile (<768px) | Swipe sideways, with frames snapping into place |
| Reduced motion | No intro, grain or flicker; the reel becomes a simple grid |

The countdown/slate intro plays once per browser session. Click, press any key or hit "Skip" to skip it.

## Deploy (free)
- **Netlify**: drag the `digital_portfolio` folder onto app.netlify.com/drop.
- **GitHub Pages**: push to a repo, then go to Settings → Pages → deploy from the `main` branch root.
