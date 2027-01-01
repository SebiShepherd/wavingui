# Packet 0011: the kit arrives without a wait

- Status: **in progress**
- Started: 2027-01-01T10:10:00+01:00
- Issue: n/a, seen in a rehearsal of the nightly update job
- Appetite: **sitting**

## Brief

- Objective: a product is offered the newest version of the kit and the brand in the next
  run of the update job, and takes it only when somebody has looked at its pictures
- Output: `default.json`, its words in `README.md`, `docs/research/kit-updates.md`
- Tools: Renovate's documentation and its dry run, which writes nothing
- Boundaries: no rule for any other package. The framework's shared rules stay as they
  are. How often the job looks stays the weekly pace of those rules. No new version: the
  products read this file from `main`
- Sources: <https://docs.renovatebot.com/key-concepts/minimum-release-age/>; <https://docs.renovatebot.com/configuration-options/>; `docs/research/kit-updates.md`

## Reference

- Renovate: `minimumReleaseAge` is there "to provide a means to reduce risk supply chain
  security risks" and "allows plenty of time to allow security researchers and automated
  security tools to catch malicious intent in packages"
  (<https://docs.renovatebot.com/key-concepts/minimum-release-age/>, read 2027-01-01)

## Decisions

Two readings came before this packet: the documentation on the wait, and a dry run that
offered a product on v0.12.0 the older v0.9.4. The rest was asked first.

### Does a new version of the kit or the brand wait before a product is offered it?

- Options: seven days, like every package; no wait
- First choice: no wait
- Answers: if the wait protects a product from a release somebody broke into, also for a
  tag of our own, it stays; if it does not, it goes
- Kind: fact
- Level: high
- Settled by: `docs/research/kit-updates.md`
- Outcome: kept

### What keeps an update of the kit or the brand from merging without a person?

- Options: nothing of its own, because the shared rules merge nothing below 1.0; a rule
  of its own that says so
- First choice: a rule of its own
- Answers: if the shared rules hold it back in every case, nothing is added; if there is a
  case where they merge it, the rule is written here
- Kind: fact
- Level: high
- Settled by: `docs/research/kit-updates.md`
- Outcome: kept

### Is a product that is on the newest version left alone?

- Options: nothing to do; `rangeStrategy: bump`, as the framework's own pin has it
- First choice: nothing to do
- Answers: if Renovate offers such a product the version it has, `bump` is set and has to
  end that; if it offers nothing, nothing is added
- Kind: fact
- Level: high
- Settled by: `docs/research/kit-updates.md`
- Outcome: kept

## Classification

- settled, high: Does a new version of the kit or the brand wait before a product is offered it?
- fact, high: What keeps an update of the kit or the brand from merging without a person?
- fact, high: Is a product that is on the newest version left alone?
- settled, high: Must a person look at a kit or brand update from 1.0 on before it merges, although small updates merge without a person in every project?
