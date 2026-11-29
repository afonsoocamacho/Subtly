# Intently distribution

Intently is published as a public source repository at [github.com/afonsoocamacho/intently](https://github.com/afonsoocamacho/intently), with its documentation at [afonsoocamacho.github.io/intently](https://afonsoocamacho.github.io/intently/). The initial source release is `v0.1.0`.

## Package identity

The intended npm package name is `@intently/core`. The registry currently returned 404 for that package lookup, which does not establish that the name is available or that the `@intently` scope is owned by this publisher. `package.json` therefore retains `"private": true`; do not publish until both the exact package name and scope ownership have been verified. The unscoped name `intently` is already used by another package.

Until the package name and scope ownership are verified and npm publication is authorized, install the tagged source release from GitHub:

```sh
npm install github:afonsoocamacho/intently#v0.1.0
```

After `@intently/core` is verified and published to the registry, the standard install command will be:

```sh
npm install @intently/core
```

Then import the library using its intended package identity:

```js
import { createInteractions } from '@intently/core';
import '@intently/core/styles.css';
const interactions = createInteractions();
interactions.start();
```

For advanced positioning install `@floating-ui/dom` separately and import `@intently/core/floating`. The main entry does not import Floating UI.

## CI and documentation deployment

GitHub Actions runs the test suite, JavaScript syntax checks and package dry-run on pushes and pull requests. The Pages workflow repeats those checks, regenerates the static site and deploys `docs/` on pushes to `main` or a manual workflow run. GitHub Pages must use **GitHub Actions** as its source in repository Settings > Pages.

## Licensing

No license has been selected for this release. Add a license file after choosing terms for reuse.
