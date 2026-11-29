# Subtly documentation website

This repository contains the Subtly JavaScript package and its static documentation website. The site documents the implemented API, framework recipes and local interactive examples.

## Preview

From the repository root:

```sh
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000. The site uses native ES modules, local styles and local package modules. An HTTP origin is required for browser modules.

## Deploy

Push to the public repository. GitHub Actions validates the package and docs, builds the static pages, then deploys `docs/` to GitHub Pages. In repository Settings > Pages, choose GitHub Actions as the source.

- Repository: https://github.com/afonsoocamacho/Subtly
- Documentation: https://afonsoocamacho.github.io/Subtly/

## Edit

- `scripts/build-docs.py`: page content, sidebar groups, search index and demo markup.
- `docs/assets/site.css`: visual design and responsive layout.
- `docs/assets/site.js`: search, navigation, copy buttons and theme controls.
- `docs/assets/kit/`: generated copy of the package modules. Do not edit directly.
- `README.md`, `DECLARATIVE.md`, `PUBLISHING.md`, `CHANGELOG.md`: source documentation.

After editing page content or package modules, regenerate the site with `npm run docs:build` and commit the generated `docs/` files.

The documentation build uses the pinned Python dependencies in `scripts/requirements-docs.txt`. Install them with `python3 -m pip install -r scripts/requirements-docs.txt` before `npm run docs:build`. Syntax highlighting is generated at build time, so the browser needs no highlighting library or external service.
