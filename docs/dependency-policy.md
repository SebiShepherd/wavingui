# How packages are updated here

- Tool configuration: `renovate.json`
- Frequency: weekly; minor and patch in one group per ecosystem, each major on its own
- Cooldown: 7 days; none for `@wavingeye/brand` and kagami, which come from this owner's own repositories
- Merged without a person: the kagami version in `.github/kagami-version`, nothing else
- Condition for that: only behind required status checks on the default branch
- CI dependencies: GitHub Actions pinned by commit hash and updated by the tool
- Security updates: on, no cooldown, none of medium or higher open past 60 days
- Update pull requests: author `app/kagami-renovate`
- Updated by hand: `@wavingeye/brand`, of type git, whose lockfile entry the tool cannot always rewrite; and every other package until 2027-01-31, see below
- Install scripts: `fsevents`, an optional package for macOS that Vite brings along; nothing here needs its script, and CI installs with `--ignore-scripts`
- Delivered without a person: nothing; a product takes a version of the kit when it raises its tag

## Who raises packages today

An agent, by hand, at the pace above. The tool has never run for this
repository: no pull request and no overview of it exists here. `renovate.json`
holds the rules it follows from the day it does. Until 2027-01-31 it runs, or
this line is decided again.

## Why

- A wait of seven days answers a release somebody broke into: most of them are
  found and taken down within days. Renovate: `minimumReleaseAge` makes it "wait
  for a specified amount of time before suggesting a dependency update"
  (<https://docs.renovatebot.com/configuration-options/>, read 2026-12-29).
- A workflow action is named by its commit, because a tag can be moved to other
  code. GitHub: "Pin actions to a full-length commit SHA"
  (<https://docs.github.com/en/actions/reference/security/secure-use>, read
  2026-12-29).
- Nothing but the kagami version merges without a person, because a package can
  move what every product shows. React, Tailwind, the icons and the brand are
  drawn by the gallery, so such an update is a changed component: its pictures
  belong in the description, and an agent adds them before it is merged.
- What a product installs is `dist/`, `css/` and the peer dependencies in
  `package.json`. The range of a peer dependency is part of the kit's interface
  and is not raised with the rest.
