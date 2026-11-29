# The Four of Us — Est. 2025

A classic-animation "movie" website about Arjun, Anisha, Shubh and Soham. They met as freshers in 2025 and became family.

It's plain HTML/CSS/JS with no build step, kept separate from the Next.js site in this repo.

## Run it locally
```bash
cd four-of-us && python3 -m http.server 8000
```
Then open http://localhost:8000

## What's inside
- **Film-leader countdown** (3‑2‑1) and letterbox bars that open the film
- **Hero:** gold dots that morph through `2025 → ARJUN → ANISHA → SHUBH → SOHAM → 4EVER` (move the mouse through them, or click to burst them)
- **Prologue:** a storybook opening
- **Ch. I – The First Day:** four dotted paths that meet as you scroll
- **Ch. II – Meet the Cast:** each name drawn in interactive dots
- **Ch. III – Somewhere Between Lectures:** a film strip that scrolls sideways
- **Ch. IV – The Picture:** the group photo starts as scattered star‑dust and comes together dot by dot as you scroll. The real photo appears for a moment, then the dots drift away like embers.
- **Ch. V – Not Friends. Family.:** the "house rules" and a polaroid
- **Rolling end credits**

## Make it yours
- Roles and one-liners for each person: `index.html` → `Chapter II` (look for ✏️)
- Memories in the film strip: `index.html` → `Chapter III`
- Words the hero dots spell: `script.js` → `HERO_WORDS`
- Photo: replace `assets/the-four.webp` (any portrait photo works)

## Deploy
Drag the `four-of-us` folder onto Netlify Drop, or put it on GitHub Pages or Vercel as a static site.
