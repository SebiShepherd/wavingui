# When does a product hear of a new version of the kit

## Question

The shared update rules make every package wait seven days. Does that wait protect a
product from anything when the package is the kit or the brand, which come from this
owner's own repositories as git tags? And once it is gone: what does Renovate offer a
product behind the newest version, what one that is already on it, and what keeps the
update from merging without a person?

## Findings

### What the wait is for

Renovate: "The use of minimumReleaseAge is not to slow down fast releasing project updates,
but to provide a means to reduce risk supply chain security risks." Fourteen days allow
"plenty of time to allow security researchers and automated security tools to catch
malicious intent in packages"
(<https://docs.renovatebot.com/key-concepts/minimum-release-age/>, read 2027-01-01). Nobody
outside reads each version of this kit for that, so nobody would find anything in those
days. Who can set a tag here can also change this file.

For a git tag the wait measures little besides. The same page: "github-tags uses the
committedDate, which is separate from when it was pushed." The date is that of the commit,
written by whoever made it, and a tag set today on an old commit has waited already.

### Which rule holds when several match

"The order of rules matters, because later rules may override configuration options from
earlier ones, if they both specify the same option"
(<https://docs.renovatebot.com/configuration-options/>, section `packageRules`, read
2027-01-01). A product names `default.json` last, so what it says holds over the shared
rules, and what the product writes below `extends` holds over it.

### What Renovate offers

Renovate 45.44.0 on 2027-01-01, lookup only, on made-up projects that extend the shared
rules and then this file. The newest versions that day were v0.14.0 of the kit, hours old,
and v0.5.0 of the brand, six days old.

| The product is on | This file before | No wait | No wait and `bump` |
| --- | --- | --- | --- |
| kit v0.12.0 | nothing: "Unexpected downgrade detected", it had picked v0.9.4 | v0.14.0 | v0.14.0 |
| brand v0.4.0 | v0.4.0, the version it has | v0.5.0 | v0.5.0 |
| the newest of both | nothing, "Unexpected downgrade detected" twice | the version it has, for both | nothing |

Why it picks a version from behind: the `package.json` of the kit and of the brand says
0.1.0 in every version, the lockfile takes that over, and Renovate compares with the
lockfile. So every tag looks newer, and the wait leaves the newest that is seven days
old. The framework's own pin has the same trait and the same answer, no wait and
`rangeStrategy: bump`.

### What merges without a person

The shared rule takes what is at 1.0 or above, and tells it by a version that does not begin
with `0.`. Asked with Renovate's own `applyPackageRules`:

| Version in `package.json` | In the lockfile | Shared rules alone | With this file |
| --- | --- | --- | --- |
| v0.12.0 | 0.1.0 | waits for a person | waits for a person |
| v0.12.0 | none | **merges by itself** | waits for a person |
| v1.2.0 | 1.2.0 | merges by itself | merges by itself |

The second row is the gap: without a lockfile the version is the tag, and `v0.12.0` does not
begin with `0.`.

## What follows

- `minimumReleaseAge: 0 days` and `rangeStrategy: bump` for the kit and the brand.
- `automerge: false` for both while the tag is below 1.0, which the shared rules mean and
  do not reach. From 1.0 on the shared rules hold for them like for any package: small
  updates merge without a person in every project, and an exception from that is the
  sponsor's to make.
