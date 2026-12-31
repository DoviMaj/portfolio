# Portfolio

The portfolio of Dovid Majowka: an island to walk around, and a simple version of the same work. Made with
[React](https://react.dev/), TypeScript, [Vite](https://vite.dev/) and [three.js](https://threejs.org/).
[React Router](https://reactrouter.com/) writes every page to an HTML file at build time.

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run lint
npm test
npm run build      # build/client holds the finished site
npm run preview
```

- `src/routes/`: the pages `/` (the island), `/simple`, `/storefront` and `/trusstor`
- `src/island/`: the island's page, and its 3D scene in `scene/`
- `src/components/`: the parts the other pages share
- `src/content/`: words, links, pictures and sample data
- `src/styles/`: the stylesheets of the other pages

While the island loads, the page shows a picture of its start: `src/images/island-portrait.webp` and
`island-landscape.webp`. Take them again, without the text, when the start of the island changes.

`public/share.jpg` (1200 × 630) is the picture that a shared link shows.

The clothing photos and the building site are CC0 photos from [StockSnap](https://stocksnap.io/). The fonts, Gabarito,
Newsreader and Hanken Grotesk, are under the SIL Open Font License.
