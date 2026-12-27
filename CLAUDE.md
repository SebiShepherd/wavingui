# CLAUDE.md

This repository works under kagami, a private framework whose rules are gates in
CI. If a gate refuses, its message says how to settle it. Its messages call it
`node_modules/kagami`; here it is a clone beside this repository, at the commit
in `.github/kagami-version`, called `<kagami>` below.

- **Work happens in packets:** one file under `docs/packets/`, one branch, one
  pull request. A commit that touches `src/`, `css/` or `gallery/` names its
  packet on a line of its own: `Packet: 0001`.
- **A changed component is shown before and after** in the description. Commit
  the change with its new baselines (`npm run baselines`), then:

  ```
  node <kagami>/src/run.mjs --base-url http://localhost:4310 --tier 0
  node <kagami>/tools/pictures.mjs evaluator-runs/<run>
  # commit docs/evaluator, push, open the pull request
  node <kagami>/tools/pictures.mjs --describe <pull request>
  ```

  Pictures on main are the last change's. A pull request without pictures of its
  own removes them (`git rm -r docs/evaluator/pictures`), or CI asks for them.
  Set `GALLERY_PORT` when something else answers on 4310. Change a component
  after the run, and the pictures are old: run it again.
- **Tier 0 compares and photographs; nobody walks and nothing judges.** kagami
  asks more of a changed component, a run with a persona, and the gallery has
  none. The commit says so, `evaluator: n/a - <reason>`, until kagami has a rule
  for a project without people in it
  (https://github.com/SebiShepherd/wavingui/issues/54).
- **A new section of the gallery** gets a line in `e2e/states.json`.
- **This repository is public**, and so are its CI logs. Invented samples only,
  no private data, and no text out of kagami.
