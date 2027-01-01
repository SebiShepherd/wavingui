# AGENTS.md

This repository works under kagami, a private framework whose rules are gates in
CI. If a gate refuses, its message says how to settle it. Its messages call it
`node_modules/kagami`; here it is a clone beside this repository, at the commit
in `.github/kagami-version`, called `<kagami>` below.

- **Work happens in packets:** one file under `docs/packets/`, one branch, one
  pull request. A commit that touches `src/`, `css/` or `gallery/` names its
  packet on a line of its own: `Packet: 0001`.
- **What reaches every product is decided in the packet first:** `css/`,
  `theme-init.js`, `src/index.ts`, `tools/`, `default.json` and
  `.github/actions/`. The packet holds `## Decisions` and `## Classification`, in
  the shape of `<kagami>/templates/packet.consumer.md`, before the first commit
  that changes one of them.
- **Words on screen** follow `docs/copy.json`.
- **A changed component is shown before and after** in the description. Commit
  the change, then:

  ```
  node <kagami>/src/run.mjs --base-url http://localhost:4310 --tier 0
  node <kagami>/tools/pictures.mjs evaluator-runs/<run>
  # commit docs/evaluator, push, open the pull request
  node <kagami>/tools/pictures.mjs --describe <pull request>
  ```

  The run draws every example on main and on the branch, 208 pictures each time,
  narrow and wide, light and dark, and shows what differs. That takes 10 to 20
  minutes. A changed line no example drew is named as a gap: add the example. A
  state that needs a click gets a line in `OPENED` in `e2e/draw-examples.mjs`.
  Set `GALLERY_PORT` when something else answers on 4310. Change a component
  after the run, and the pictures are old: run it again.
- **A view that changed and is not in those pictures is red** in the job `gallery
  pictures`: a fault, or a change nobody looked at. Before, after and the difference hang
  on the run. `npm run pictures` does the same here.
- **Tier 0 compares and photographs; nobody walks and nothing judges.** kagami
  asks more of a changed component, a run with a persona, and the gallery has
  none. The commit says so, `evaluator: n/a - <reason>`, until kagami has a rule
  for a project without people in it
  (https://github.com/SebiShepherd/wavingui/issues/54).
- **A new section of the gallery** gets a line in `e2e/states.json`, and is drawn
  from then on.
- **Packages are raised by Renovate**, by the rules in `docs/dependency-policy.md`, and by
  hand until it runs here. Small updates merge on green. An action in a workflow
  names a commit.
- **This repository is public**, and so are its CI logs. Invented samples only,
  no private data, and no text out of kagami.
