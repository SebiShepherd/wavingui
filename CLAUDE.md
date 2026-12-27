# CLAUDE.md

This repository works under kagami, a private framework whose rules are gates in
CI. If a gate refuses, its message says how to settle it. Its messages call it
`node_modules/kagami`; here it is a clone beside this repository, at the commit
in `.github/kagami-version`, called `<kagami>` below.

- **Work happens in packets:** one file under `docs/packets/`, one branch, one
  pull request. A commit that touches `src/`, `css/` or `gallery/` names its
  packet on a line of its own: `Packet: 0001`.
- **A changed component is shown before and after** in the description. Once the
  change is committed with its new baselines (`npm run baselines`):

  ```
  node <kagami>/src/run.mjs --base-url http://localhost:4310
  node <kagami>/tools/save-report.mjs evaluator-runs/<run>
  node <kagami>/tools/pictures.mjs evaluator-runs/<run>
  # commit docs/evaluator, push, open the pull request
  node <kagami>/tools/pictures.mjs --describe <pull request>
  ```

  Nobody walks the gallery, so a run compares the pictures and judges them. Set
  `GALLERY_PORT` when something else answers on 4310. Another component change
  after the run needs a new run.
- **A new section of the gallery** gets a line in `e2e/states.json`.
- **This repository is public**, and so are its CI logs. Invented samples only,
  no private data, and no text out of kagami.
