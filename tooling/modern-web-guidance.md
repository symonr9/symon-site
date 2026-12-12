# Modern Web Guidance

This repository pins Chrome’s `modern-web-guidance` CLI through npm and the lockfile. Use it when changing responsive layouts, navigation, images, animation, accessibility, or browser APIs.

```sh
npm run guidance -- search "responsive images"
npm run guidance -- retrieve responsive-design
```

Pick a guide ID from the search results and pass that ID to `retrieve`. The npm command runs the installed package with telemetry disabled. The package includes its guide catalog, so searches and retrieval work offline after `npm ci`. Check guidance alongside the project’s own layout and motion requirements. [Chrome Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/get-started)

For this site, start with `responsive-design`, `navbar`, and `motion`. Keep a single semantic navigation visible at narrow widths, use fluid type with rem-based limits, reserve space for images, and enable portrait motion only when the visitor allows it.
