# How packages are updated here

- Tool configuration: `renovate.json`, which extends the rules every project of this owner shares
- Frequency: weekly; minor and patch in one group per ecosystem, each major on its own
- Cooldown: 7 days; 14 days for updates merged without a person; none for `@wavingeye/brand` and kagami, which come from this owner's own repositories
- Merged without a person: patch and minor from 1.0 on, their security fixes among them, and the kagami version; never a major, a version below 1.0 or a workflow action
- Condition for that: only behind required status checks on the default branch
- CI dependencies: GitHub Actions pinned by commit hash and updated by the tool
- Security updates: on, no cooldown, none of medium or higher open past 60 days
- Update pull requests: author `app/kagami-renovate`
- Updated by hand: `@wavingeye/brand`, of type git, whose lockfile entry the tool cannot always rewrite
- Install scripts: `fsevents`, an optional package for macOS that Vite brings along; nothing here needs its script, and CI installs with `--ignore-scripts`
- Delivered without a person: nothing; a product takes a version of the kit when it raises its tag

## Who raises packages today

Renovate, from the day this repository is on the list of the nightly job that
runs it. It has not run here yet, so until then an agent raises them by hand, at
the pace above.

## What judges an update

The checks `main` requires: types, build, unit tests, `dist/` against a fresh
build, the theme's contrast, the browser tests over the gallery and the
framework's rules. A red one keeps the old version. The job `gallery pictures`
draws the gallery before and after and is red when a view differs by more than a redrawn
icon (`docs/research/picture-tolerance.md`). An update cannot say that it is
meant: who wants it all the same takes it on a branch of their own.

## What a merge sets off

Nothing outside this repository. A version of the kit is a tag somebody sets by hand,
and a product takes it when it raises its own. An update that turns out wrong is
reverted here, before the next tag or with one.

## Why

- A wait of seven days answers a release somebody broke into: most of them are
  found and taken down within days. Renovate: `minimumReleaseAge` makes it "wait
  for a specified amount of time before suggesting a dependency update"
  (<https://docs.renovatebot.com/configuration-options/>, read 2026-12-29).
- A workflow action is named by its commit, because a tag can be moved to other
  code. GitHub: "Pin actions to a full-length commit SHA"
  (<https://docs.github.com/en/actions/reference/security/secure-use>, read
  2026-12-29).
- Small updates merge without a person, by the sponsor's decision of 2026-12-31 for
  every project. A picture that might differ is no reason to hold one back: comparing
  pictures is a machine's work.
- What a product installs is `dist/`, `css/` and the peer dependencies in
  `package.json`. The range of a peer dependency is part of the kit's interface
  and is not raised with the rest.
