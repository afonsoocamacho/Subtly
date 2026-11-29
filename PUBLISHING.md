# Intently distribution

Intently is published as a public source repository at [github.com/afonsoocamacho/intently](https://github.com/afonsoocamacho/intently), with its documentation at [afonsoocamacho.github.io/intently](https://afonsoocamacho.github.io/intently/). The initial source release is `v0.1.0`.

## Package identity

The intended npm package name is `subtly`. npm returned 404 when checked, so it appeared available at that time. Package names are claimed by whoever publishes first. `package.json` remains marked `private` to prevent accidental publication. Check the name again immediately before publishing.

Until the npm package is published, install the current source from GitHub:

```sh
npm install github:afonsoocamacho/intently#main
```

After verifying the name is still available and publishing `subtly`, the standard install command will be:

```sh
npm install subtly
```

Then import the library using the package identifier:

```js
import { createInteractions } from 'subtly';
import 'subtly/styles.css';
const interactions = createInteractions();
interactions.start();
```

For advanced positioning install `@floating-ui/dom` separately and import `subtly/floating`. The main entry does not import Floating UI.

## CI and documentation deployment

GitHub Actions runs the test suite, JavaScript syntax checks and package dry-run on pushes and pull requests. The Pages workflow repeats those checks, regenerates the static site and deploys `docs/` on pushes to `main` or a manual workflow run. GitHub Pages must use **GitHub Actions** as its source in repository Settings > Pages.

## Licensing

No license has been selected for this release. Add a license file after choosing terms for reuse.
