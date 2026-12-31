# Packet 0010: the gallery's pictures are compared in CI

- Status: **awaiting acceptance**
- Started: 2026-12-31T20:36:00+01:00
- Issue: #84
- Appetite: **sitting**

## Brief

- Objective: a change nobody meant to make to how the kit looks is red before it is merged,
  also in an update that merges without a person
- Output: the job `gallery pictures` in `.github/workflows/ci.yml`,
  `e2e/compare-pictures.mjs`, `e2e/pictures.compare.ts`, `e2e/meant.ts`,
  `docs/research/picture-tolerance.md`
- Tools: the drawn examples of packet 0003, Playwright's comparison
- Boundaries: no component changes. The job is not made a required check here: that is a
  setting of the repository, made once it was green on `main`. The one committed baseline
  stays as it is
- Sources: <https://playwright.dev/docs/test-snapshots>; <https://github.com/mapbox/pixelmatch>; `docs/research/picture-tolerance.md`

## Reference

- Playwright: "For consistent screenshots, run tests in the same environment where the
  baseline screenshots were generated"
  (<https://playwright.dev/docs/test-snapshots>, read 2026-12-31). Taken further: the
  baseline is not kept but drawn again, from main, in the same job

## Decisions

The measurements were made before this packet was committed; the question they answer
came with the task.

### Is a view compared with main drawn again, or with a picture kept in the repository?

- Options: main drawn again in the same job; a picture kept in the repository
- First choice: main drawn again
- Answers: if pictures depend on the machine, main is drawn again; if they do not, a kept
  picture is cheaper
- Kind: fact
- Level: low
- Settled by: <https://playwright.dev/docs/test-snapshots>
- Outcome: kept

### How far may a view differ from main before the check is red?

- Options: not at all; one limit on the pixels that differ; two limits
- First choice: one limit
- Answers: if a redrawn icon and the smallest fault are told apart by one number, one
  limit; if not, two; if no update moves a pixel, none at all
- Kind: fact
- Level: low
- Settled by: `npm run pictures`, over an update and twelve planted faults, in
  `docs/research/picture-tolerance.md`
- Outcome: changed

### Who may say that a changed view is meant?

- Options: anybody, with a line in the commit; a branch that commits the pictures; nobody
- First choice: a branch that commits the pictures, and never one of the update tool
- Answers: small updates merge without a person and a machine judges the pictures, so an
  update cannot excuse itself; a meant change is already shown in the description
- Kind: settled
- Level: low
- Settled by: `docs/dependency-policy.md` and `CLAUDE.md`, "A changed component is shown
  before and after"
- Outcome: kept

### Does a red picture check hold a merge back, so that the job is a required check on main and not only a report?

- Options: a required check; a report
- First choice: a required check
- Answers: small updates merge only behind required checks, so a report would hold none back
- Kind: settled
- Level: low
- Settled by: `docs/dependency-policy.md`, "Condition for that". The setting is made after the
  job was green on `main` once
- Outcome: kept

### When an update brings another browser with Playwright, are both sides drawn with main's browser, so that the browser's own drawing is never judged?

- Options: each side with its own browser; both with main's
- First choice: both with main's
- Answers: if a new browser moves pixels by itself, both are drawn with main's; if not, each
  with its own
- Kind: fact
- Level: low
- Settled by: `npm run examples` with Playwright 1.64.1 and 1.66.0, in
  `docs/research/picture-tolerance.md`
- Outcome: kept

## Classification

- fact, low: Is a view compared with main drawn again, or with a picture kept in the repository?
- fact, low: How far may a view differ from main before the check is red?
- settled, low: Who may say that a changed view is meant?
- settled, low: Does a red picture check hold a merge back, so that the job is a required check on main and not only a report?
- fact, low: When an update brings another browser with Playwright, are both sides drawn with main's browser, so that the browser's own drawing is never judged?

## How a meant change gets green

It takes the way it takes today, and nothing more: draw the pictures, commit them, show
them in the description. The commit holds `pictures.json`, a list of every view that
changed. The job lets those views differ and no other, so a second change beside the
meant one is red. A component changed after the pictures makes the list old, and then it
counts for nothing.

An update cannot take that way. On a branch of the update tool, `renovate/...`, the list is
not read, whoever commits it. The tool merges its own pull requests only. Who wants an update
that changes the looks makes a branch of their own with it, and there somebody sees it.

## Done when

- [x] gate: check-packet-done
- [x] test: npm run check (`src/meant.spec.ts`)
- [x] test: npm run pictures
