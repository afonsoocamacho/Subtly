# Subtly documentation website

The public documentation website is [subtly-website.vercel.app](https://subtly-website.vercel.app/). Its editable Next.js source lives in the separate private `afonsoocamacho/subtly-website` repository. This library repository retains a legacy static documentation build for existing GitHub Pages links and source history.

## Preview

From the repository root:

```sh
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000. The site uses native ES modules, local styles and local package modules. An HTTP origin is required for browser modules.

## Legacy GitHub Pages deployment

Push to the public repository. GitHub Actions validates the package and docs, builds the static pages, then deploys `docs/` to GitHub Pages. In repository Settings > Pages, choose GitHub Actions as the source.

- Repository: https://github.com/afonsoocamacho/Subtly
- Legacy documentation: https://afonsoocamacho.github.io/Subtly/

## Edit the legacy documentation

- `scripts/build-docs.py`: page content, sidebar groups, search index and demo markup.
- `scripts/demo_examples.py`: task-based example HTML and JavaScript. Each snippet powers both the live preview and its copyable source.
- `scripts/home_page.py`: landing-page content and layout.
- `scripts/build-docs-ui.mjs` and `scripts/docs-ui.js`: local Bootstrap styles and keyboard-aware tabs, bundled with esbuild.
- `docs/assets/site.css`: visual design and responsive layout.
- `docs/assets/site.js`: search, navigation, copy buttons and theme controls.
- `docs/assets/kit/`: generated copy of the package modules. Do not edit directly.
- `README.md`, `DECLARATIVE.md`, `PUBLISHING.md`, `CHANGELOG.md`: source documentation.

After editing page content or package modules, regenerate the site with `npm run docs:build` and commit the generated `docs/` files.

The documentation build uses the pinned Python dependencies in `scripts/requirements-docs.txt`. Install them with `python3 -m pip install -r scripts/requirements-docs.txt` before `npm run docs:build`. Syntax highlighting is generated at build time, so the browser needs no highlighting library or external service.

## UI and examples

The website uses Bootstrap 5.3.9 for forms, buttons, layout and tabs. Only the tab JavaScript is bundled. Its stylesheet and license are copied locally during the build. No CDN is used. Bootstrap and the documentation build tools remain development dependencies and are excluded from the published library.

Examples are grouped by the task they improve. The Preview, HTML and JavaScript tabs share one source. Examples with simulated requests say so explicitly. The generated code includes an AbortController for application listeners and the utility-specific cleanup. Call cleanup when your component unmounts. The optional floating example replaces the website's bundled module URL with the package subpath in its displayed source.

## Checks and security

Run `npm test`, `npm run check`, `npm run docs:build`, `npm run docs:check`, `npm run security:check` and `npm audit --audit-level=moderate`. The documentation validator checks local links, fragments, duplicate IDs, ARIA references and basic accessibility markup. Browser QA should cover keyboard use, mobile widths, tabs, form errors, race conditions, rollback and cleanup.

See [SECURITY.md](SECURITY.md) for security boundaries and maintainer settings. GitHub Pages does not allow custom response-header configuration here, so the site declares its content security policy in HTML. This cannot enforce header-only policies such as frame-ancestors.

The documentation structure was informed by Floating UI's task demonstrations and Radix's adjacent preview/source examples. Subtly's content, examples and visual design are its own.
