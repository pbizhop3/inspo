# Inspo board

A Pinterest-style board of Instagram posts and your own projects.

## Files
- `index.html`: page layout
- `style.css`: look (colours at the top, masonry grid in `#board`)
- `app.js`: builds cards, filters, loads more on scroll
- `posts.js`: **your pins. This is the file you'll edit most.**
- `images/`: put photos of your own projects here

## Add a pin
Open `posts.js` and add a line:
```js
{ ig: "https://www.instagram.com/p/XXXX/", tags: ["Design"] },
{ img: "images/cart.jpg", title: "Shop cart build", tags: ["Projects"] },
{ imgs: ["images/a.jpg", "images/b.jpg"], title: "Carousel", tags: ["Projects"] },
```

## Preview on your computer
Instagram embeds don't load from a double-clicked file. Run a tiny server in this folder:
```
python -m http.server 8000
```
then open http://localhost:8000

## Put it online (free, GitHub Pages)
1. Make a GitHub account and a new public repo, e.g. `inspo`.
2. Upload all these files (Add file → Upload files).
3. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/root` → Save.
4. After a minute your site is at `https://YOURNAME.github.io/inspo/`. Put that in your Instagram bio.

To update: edit `posts.js` on GitHub (pencil icon) and commit. The site updates in about a minute.
