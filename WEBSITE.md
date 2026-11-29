# Intently documentation website

This repository includes the existing v0.1.0 package and a self-contained static documentation website. The website intentionally documents the implemented API separately from future roadmap proposals.

## Preview the website

From the repository root:

```sh
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000. The documentation needs an HTTP origin to load native JavaScript modules; double-clicking HTML files may not work. The site has no required CDN, external fonts, framework or build-time dependency for viewing the generated files.

## Publish on GitHub Pages

1. Push the repository to GitHub. See PUBLISHING.md for initial repository setup.
2. In repository Settings > Pages, select GitHub Actions as the source, then run Deploy documentation from the Actions tab.
3. GitHub will display the published site URL. The repository URL is https://github.com/afonsoocamacho/intently and the expected site URL is https://afonsoocamacho.github.io/intently/. No license has been selected yet.

For an existing repository, copy the new docs/, scripts/ and WEBSITE.md into it. No API changes were made to the original package. Commit and push the files. There is no need to change the package version merely to publish the documentation.

## Edit or regenerate documentation

- `scripts/build-docs.py`: page content, reference catalogue, example markup and example JavaScript.
- `docs/assets/site.css`: visual design and responsive layout.
- `docs/assets/site.js`: search, navigation, copy buttons and theme controls.
- `docs/assets/kit/`: generated copy of the actual package source. Do not edit directly.
- `README.md`, `DECLARATIVE.md`, `PUBLISHING.md`, `CHANGELOG.md`: source documentation included in the website.

Regenerate after editing package source or documentation:

```sh
python3 -m pip install mistune==3.2.1
python3 scripts/build-docs.py
```

Commit the generated docs files. The documentation website is not included in the npm package's files allowlist, so it does not increase installed package size.

## Validation

```sh
npm test
npm run check
node --check docs/assets/site.js
node --check docs/assets/demos.js
```

For the browser smoke test, install Python Playwright, install Chromium, start the preview server at port 8765 and run `python3 scripts/smoke-test.py`. The script can also use its offline fixture mode for DOM testing without network navigation; see the script's command-line options. The checks are not a substitute for real browser, screen reader and framework integration testing.

## Examples and scope

Network examples simulate requests locally. Draft recovery stores only an explicit sample title in session storage. Prefetch targets only another local documentation page. The floating positioning API is documented with an implementation recipe, not a standalone live demo, because its optional Floating UI dependency is not bundled into this static site. The framework integration snippets are recipes, not separately built applications. Planned v4 utilities appear on the roadmap and are not exposed as if they were implemented.
