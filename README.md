# Meme Generator

A simple single-page meme generator. Pick a built-in template or upload your own image, add top and bottom text (white with a black outline), adjust font size, and download the result as a PNG.

## Features

- Built-in template gallery
- Upload custom images (JPG, PNG, GIF, WebP, etc.)
- Top and bottom text (auto uppercased, meme style)
- Adjustable font size (24–120px)
- Live canvas preview
- Download as PNG

## Run locally

**Option 1 — quick**

Open `index.html` in your browser (double-click or drag into a tab).

**Option 2 — recommended**

From this folder:

```bash
npx serve .
```

Then open the URL shown (usually `http://localhost:3000`).

## Files

- `index.html` — page structure
- `styles.css` — layout and theme
- `app.js` — canvas rendering and download
- `assets/templates/` — bundled template images

## Usage

1. Click a template thumbnail or upload your own image.
2. Enter top and/or bottom text.
3. Use the font size slider to resize text.
4. Click **Download meme** to save `meme.png`.
