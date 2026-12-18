# Drift bei einer gemeinsamen UI-Bibliothek: Kopien und alte Versionen

## Question

Wie verhindert man, dass Projekte, die eine gemeinsame UI-Bibliothek nutzen, eigene Kopien ihrer Bausteine weiterpflegen oder auf alten Versionen der Bibliothek stehen bleiben? Und wo gehört diese Prüfung hin: in die Bibliothek selbst, in ein allgemeines Prozess-Framework oder in Standardwerkzeuge?

## Would overturn

1. Ein verbreitetes Standardwerkzeug deckt beides für eine per Git-Tag eingebundene Bibliothek schon ab. Dann wird nichts Eigenes gebaut, sondern das Werkzeug eingerichtet.
2. Etablierte Design-Systeme beschreiben lokale Kopien ihrer Bausteine ausdrücklich als gewollten Weg (kopieren statt installieren). Dann wäre ein Verbot der falsche Ansatz.

- Asked: https://github.com/SebiShepherd/wavingui/issues/35
- Answered: Sponsor im Chat am 2026-12-18 mit „passt“, festgehalten in wavingui#35.

Frage und Kriterium stehen wörtlich wie in wavingui#35. Die Recherche schrieb ein Agent, der nur die Frage kannte, nicht den Vorschlag. Der Text ab hier ist seine Fassung, unverändert. Das Urteil gegen die Kriterien steht in `docs/specs/0008-kit-drift.md`, nicht hier.


Alle Quellen am 2026-12-18 gelesen. Eingebunden wird die Bibliothek als `github:owner/repo#vX.Y.Z`, nicht über eine Registry.

## Findings

### 1. Zwei verschiedene Probleme, zwei verschiedene Mechanismen

Hinter der Frage stecken zwei Probleme:

* **Versionsdrift:** Ein Projekt bleibt auf einem alten Tag stehen.
* **Kopiedrift:** Ein Projekt pflegt eigene Kopien von Bausteinen, die es in der Bibliothek schon gibt.

Gegen das erste hilft ein Werkzeug, das Tags vergleicht. Gegen das zweite hilft eines, das Quelltext vergleicht. Die Quellen behandeln beide getrennt, und keines der gefundenen Werkzeuge deckt beides ab.

Beide Muster sind in der Praxis belegt:

* **Alte Versionen:** Nathan Curtis (2018) schreibt: "Most teams adopting a systems don’t upgrade with every system release."
* **Kopien:** Kalinichenko (2024) beschreibt, wie sie entstehen: "A team under delivery pressure copies a component into the app because the release window is tight."
* **Größenordnung auf der Designseite:** Salesforce fand in einem Figma-Audit "thousands of detached Salesforce Lightning Design System (SLDS 2) instances", allein beim Button-Icon "more than 3,000 detachments in the past year".

Kontrollierte Messungen, was Drift kostet, habe ich nicht gefunden. Die Belege sind Herstellerdokumentation, Quellcode und Praxisberichte.

### 2. Versionsdrift: Standardwerkzeuge können Git-Tag-Abhängigkeiten heben

**npm selbst hilft hier kaum.**

* Die Dokumentation zu `npm outdated` sagt: "Git dependencies will always be reinstalled, because of how they're specified."
* Im Beispiel derselben Seite steht für eine Git-Abhängigkeit in den Spalten Wanted und Latest nur `git`, also keine Versionsangabe.
* `npm outdated` taugt damit nicht als Prüfung für diese Einbindungsart.

**Renovate erkennt genau die Form `github:owner/repo#vX.Y.Z`.** Laut Quellcode des npm-Managers (`lib/modules/manager/npm/extract/common/dependency.ts`) wird das Präfix entfernt (`.replace(regEx(/^github:/), '')`) und der Wert an `#` geteilt.

* **Versionsähnliche Referenz:** Sieht der Teil nach `#` wie eine Version aus, gilt `dep.datasource = GithubTagsDatasource.id;` und `dep.packageName = githubOwnerRepo;`. Renovate liest dann die Tags des Repos und schlägt per Pull Request den neuesten vor.
* **Branch:** Branches werden übersprungen (`dep.skipReason = 'unversioned-reference';`).
* **Commit-Hash:** Er wird als Digest geführt.
* **Offener Punkt:** Ob ein führendes `v` die Prüfung `isVersion` besteht, habe ich im Code nicht verifiziert. Das hängt am Versionierungsmodul, das ich nicht gelesen habe.
* **Tag-Quelle:** Die Datasource-Doku sagt, Renovate lese Tags auf GitHub über die API und falle sonst auf `git ls-remote` zurück.

**Dependabot hebt laut Quellcode ebenfalls an Versions-Tags gepinnte Git-Abhängigkeiten.** In `npm_and_yarn/lib/dependabot/npm_and_yarn/update_checker.rb` stehen dazu folgende Kommentare und Zeilen:

* "# If there was a semver requirement provided or the dependency was" / "# pinned to a version, look for the latest tag"
* "# Update the git tag if updating a pinned version"
* `return dependency_source_details&.merge(ref: new_tag&.tag)`

In der offiziellen Dokumentation der unterstützten Ökosysteme fand ich keine Aussage zu Git-Abhängigkeiten bei npm. Diese Aussage stützt sich also nur auf den Code.

**npm erlaubt statt eines festen Tags auch einen Bereich.** Laut `package.json`-Doku gilt: "If the commit-ish has the format `#semver:<semver>`, `<semver>` can be any valid semver range or exact version, and npm will look for any tags or refs matching that range in the remote repository". Renovate behandelt `semver:` laut demselben Quellcode ebenfalls mit `github-tags`. Damit wird ein Upgrade aber nur möglich, nicht erzwungen: Die Lockdatei hält die aufgelöste Version fest.

**Wichtig für die Einbindungsart: npm 12 lehnt Git-Abhängigkeiten standardmäßig ab.** Die Doku zu `npm install` (v12) sagt zu `allow-git`:

* "As of npm 12 the default is `none`."
* "Opt in explicitly per project (in `.npmrc`) or per command (on the CLI) when you need git deps."
* "`root` only allows git dependencies defined in your project's package.json to be fetched and installed."

Jedes Projekt, das die Bibliothek per Git-Tag zieht, braucht unter npm 12 also `allow-git=root` (oder `all`) in seiner `.npmrc`. Eine Suchquelle berichtet von einem Fehler bei `root` (npm/cli Issue 9189). Das habe ich nicht selbst gelesen, es ist sekundär.

**Ein Bot schlägt vor, er erzwingt nichts.** Ein Upgrade-PR lässt sich liegen lassen. Wer verhindern will, dass ein Projekt *stehen bleibt*, braucht zusätzlich eine Regel, wie weit ein Projekt zurückliegen darf, und eine Prüfung, die bei Überschreitung rot wird.

Das bestgeprüfte Vorbild für so eine Regel ist Googles One Version Rule:

* **Regel:** "There may only be one version of a package in `//third_party`." Sie gilt ausdrücklich auch für "forks or separate copies having different package names".
* **Begründung:** "At best, having multiple copies of the code means twice as many locations need to be kept up to date."
* **Ausnahmen, zeitlich begrenzt:** "Exceptions <1 month are always approved". Längere Ausnahmen brauchen einen vom Director abgezeichneten Migrationsplan, und es heißt: "We rarely grant permanent exceptions to the one version policy."
* **Kostenverteilung:** Titus Winters (Software Engineering at Google, Kap. 21) begründet sie mit dem Satz "Given time, all forks will become expensive." Im Modell "Live at Head" liegt die Last beim Anbieter: "putting the burden on an API provider to test against and change all of its downstream customers".

Übertragen auf eine kleine Landschaft mit Git-Tags heißt das:

* Der Bot öffnet das Upgrade, sodass der Anbieter die Arbeit anstößt.
* Ein Rückstand ist nur als befristete, begründete Ausnahme zulässig.
* Ewig gepinnte Projekte sind nicht vorgesehen.

Diese Übertragung ist meine Folgerung, keine Aussage der Quellen.

### 3. Kopiedrift: Standardwerkzeuge finden Duplikate, aber nur die Bibliothek weiß, was eine Kopie ist

**Duplikaterkennung über Quelltext.** jscpd ist ein Copy-Paste-Detektor für über 220 Formate, darunter TSX.

* **Abbruch in CI:** "A copy fails the run with exit code 1". Mit "`--fail-on-new-clones[=N]` tolerates legacy clones and fails the build on regressions" lässt sich ein Altbestand einfrieren und nur neuer Zuwachs blockieren.
* **Vergleich zweier Bäume:** "`--compare` takes two folders and pairs their functions with the `--semantic` model". Laut README ist das experimentell.
* **Offener Punkt:** Ob jscpd den installierten Bibliotheksquelltext unter `node_modules` als zweiten Baum ohne Zusatzkonfiguration einbezieht, habe ich nicht geprüft.

**Importregeln.** ESLint `no-restricted-imports` "allows you to specify imports that you don’t want to use in your application", per "`gitignore`-style patterns or regular expressions". Ein angehängtes "message" kann auf den Bibliotheksbaustein verweisen.

* Damit lässt sich verbieten, dass ein Projekt lokale Pfade importiert, die Bibliotheksbausteine nachbauen.
* Die Liste der verbotenen Muster kann aber nur jemand pflegen, der den Bestand der Bibliothek kennt.

**Nutzungsmessung.** react-scanner "statically analyzes the given code (TypeScript supported) and extracts React components and props usage". Mit der Option `importedFrom` wird eine Komponente nur gemeldet, wenn ihre Importquelle passt. Damit lässt sich zählen, wie viele Bausteine aus der Bibliothek kommen und wie viele nicht.

* Jimdos components-stats baut darauf auf und sammelt "stats about UI components usage across the GitHub org".
* Versionen pro Repo oder lokale Komponenten meldet components-stats laut README nicht.

**Vorbild: Die Bibliothek liefert die Regel selbst.** Atlassian liefert zum Design System ein eigenes ESLint-Plugin (`@atlaskit/eslint-plugin-design-system`) mit Regeln wie `no-deprecated-imports` und `no-banned-imports`.

* Laut Changelog wurden bei der Ablösung von Paketen gleich passende Deprecation-Regeln mitgeliefert.
* Das Wissen über Abkündigungen reist also mit der Version der Bibliothek.
* Diese Angaben stammen aus Suchergebnissen über die npm- und unpkg-Seiten. Die Regelseite auf atlassian.design lieferte beim Abruf keinen Inhalt. Sie sind daher sekundär.

**Gegenmodell: Kopie als Prinzip, mit Diff-Werkzeug.** shadcn/ui verteilt Bausteine absichtlich als Quelltext ins Projekt: "This is not a component library. It is how you build your component library."

* Die Doku stellt selbst die Frage "How do I pull upstream updates in an Open Code approach?". Auf der gelesenen Seite beantwortet sie sie nicht.
* Das Changelog zu CLI v4 (März 2026) nennt als Mittel: "You can use the `--diff` flag to check for registry updates."
* Lehre daraus: Wer Kopien zulässt, braucht ein Werkzeug, das die Kopie gegen die Quelle vergleicht. Bei shadcn liefert es der Anbieter der Bausteine mit, und es ist ein manueller Abgleich, keine Sperre.

### 4. Wo die Prüfung hingehört

Die Quellen legen eine Aufteilung in drei Schichten nahe. Die Zuordnung ist meine Synthese, die Belege stehen jeweils dabei.

**Standardwerkzeuge: die Mechanik.** Tags vergleichen und Upgrade-PRs öffnen kann Renovate (oder Dependabot) für genau diese Einbindungsform bereits. Duplikate finden kann jscpd, Importe verbieten kann ESLint, Nutzung zählen kann react-scanner. Nichts davon muss man selbst bauen.

**Die Bibliothek: das inhaltliche Wissen.** Nur die Bibliothek weiß:

* welche Bausteine sie exportiert,
* welche abgekündigt sind,
* welche Namen oder Pfade in einem Projekt auf eine Kopie hindeuten.

Dieses Wissen ändert sich mit jeder Version. Deshalb gehört es versioniert in die Bibliothek, etwa als mitgelieferte ESLint-Konfiguration oder als exportierte Bausteinliste, die eine Prüfung liest. Vorbild ist Atlassians Plugin.

Ein Projekt auf altem Tag prüft dann folgerichtig gegen den alten Bestand. Das ist kein Fehler: Der Versionsrückstand wird von der Versionsprüfung erfasst, nicht von der Kopieprüfung.

**Das Prozess-Framework: nur die Verbindlichkeit, ohne UI-Wissen.** Dorthin gehören:

* die Regel, dass jedes Projekt, das eine gemeinsame Abhängigkeit deklariert, Bot-Konfiguration und Drift-Prüfung verdrahtet hat und dass eine rote Prüfung den Merge blockiert,
* die Rückstandsgrenze mit befristeten Ausnahmen nach dem Muster der One Version Rule.

Die Plattformen kennen genau diese Schicht:

* **Renovate:** Geteilte Presets für alle Repos ("want the same custom config across all or most of them"), eingebunden über `"github>owner/name"`.
* **GitHub:** Organisations-Rulesets: "Ruleset workflows can be configured at the organization or enterprise level to require workflows to pass before merging pull requests."

Ein Framework, das selbst UI-Bausteine kennt, würde Bibliothekswissen an zweiter Stelle duplizieren, also genau die Drift erzeugen, die es verhindern soll.

**Messung ergänzt die Sperre, ersetzt sie nicht.** Kalinichenko nennt CI "the most practical place to collect usage signals at scale". Bei verteilten Repos seien "package registry data and scheduled scans" realistischer. Seine Leitfragen sind:

* "Which teams are still on old package versions?"
* "Which local components wrap core design system primitives?"

Er warnt auch: "A wrapper is not automatically a problem." Eine Kopieprüfung braucht also einen Weg, berechtigte lokale Hüllen auszunehmen, etwa über eine Ausnahmeliste mit Begründung.

## Sources

Alle Quellen am 2026-12-18 gelesen.

**Selbst gelesen**

1. npm Docs, "package.json", Abschnitte Git URLs as Dependencies und GitHub URLs. https://docs.npmjs.com/cli/v10/configuring-npm/package-json
   * "If the commit-ish has the format `#semver:<semver>`, `<semver>` can be any valid semver range or exact version, and npm will look for any tags or refs matching that range in the remote repository"
2. npm Docs v12, "npm install", Option `allow-git`. https://docs.npmjs.com/cli/v12/commands/npm-install
   * "As of npm 12 the default is `none`."
   * "Opt in explicitly per project (in `.npmrc`) or per command (on the CLI) when you need git deps."
3. npm Docs v12, "npm outdated". https://docs.npmjs.com/cli/v12/commands/npm-outdated
   * "Git dependencies will always be reinstalled, because of how they're specified."
   * "npm outdated and npm update have to fetch Git repos to check."
4. Renovate Quellcode, npm-Manager, `dependency.ts` (Branch main). https://raw.githubusercontent.com/renovatebot/renovate/main/lib/modules/manager/npm/extract/common/dependency.ts
   * `dep.datasource = GithubTagsDatasource.id;`
   * `dep.skipReason = 'unversioned-reference';`
5. Renovate Docs, Datasource git-tags. https://docs.renovatebot.com/modules/datasource/git-tags/
   * "Renovate reads the tags of a repository with `git ls-remote`, so this datasource works with any git host."
6. Renovate Docs, npm-Manager. https://docs.renovatebot.com/modules/manager/npm/
   * Nennt `github-tags` als unterstützte Datasource, sagt aber nichts zu `github:`.
7. Renovate Docs, Config Presets. https://docs.renovatebot.com/config-presets/
   * "want the same custom config across all or most of them"
   * Referenz `"github>owner/name"`
   * Die Seite wurde über ein Zusammenfassungswerkzeug gelesen. Die beiden Zitate sind wörtlich, der Rest paraphrasiert.
8. Dependabot Quellcode, `npm_and_yarn/update_checker.rb` (Branch main). https://raw.githubusercontent.com/dependabot/dependabot-core/main/npm_and_yarn/lib/dependabot/npm_and_yarn/update_checker.rb
   * "# Update the git tag if updating a pinned version"
9. GitHub Docs, Supported ecosystems and repositories. https://docs.github.com/en/code-security/reference/supply-chain-security/supported-ecosystems-and-repositories
   * npm ist unterstützt. Zu Git-Abhängigkeiten bei npm fand ich in den ersten 100000 Zeichen nichts. Der Rest der Seite ist ungelesen.
10. GitHub Docs (Enterprise Cloud), Available rules for rulesets. https://docs.github.com/en/enterprise-cloud@latest/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
    * "Ruleset workflows can be configured at the organization or enterprise level to require workflows to pass before merging pull requests."
11. Google Open Source, "The One Version Rule". https://opensource.google/docs/thirdparty/oneversion/
    * "There may only be one version of a package in `//third_party`."
    * "Exceptions <1 month are always approved"
    * "We rarely grant permanent exceptions to the one version policy."
12. Titus Winters, "Dependency Management", in Software Engineering at Google, Kap. 21. https://abseil.io/resources/swe-book/html/ch21.html
    * "Given time, all forks will become expensive."
    * "putting the burden on an API provider to test against and change all of its downstream customers"
13. jscpd README. https://github.com/kucherenko/jscpd
    * "A copy fails the run with exit code 1"
    * "`--fail-on-new-clones[=N]` tolerates legacy clones and fails the build on regressions"
14. ESLint, Regel `no-restricted-imports`. https://eslint.org/docs/latest/rules/no-restricted-imports
    * "This rule allows you to specify imports that you don’t want to use in your application."
15. react-scanner README. https://github.com/moroshko/react-scanner
    * "statically analyzes the given code (TypeScript supported) and extracts React components and props usage"
16. Jimdo components-stats README. https://github.com/Jimdo/components-stats
    * "Collect stats about UI components usage across the GitHub org"
17. shadcn/ui Docs, Einführung. https://ui.shadcn.com/docs
    * "This is not a component library. It is how you build your component library."
18. shadcn/ui Changelog, März 2026, CLI v4. https://ui.shadcn.com/docs/changelog/2026-03-cli-v4
    * "You can use the `--diff` flag to check for registry updates."
19. shadcn/ui Docs, CLI. https://ui.shadcn.com/docs/cli
    * "--diff [path] show diff for a file."
20. Nathan Curtis, "Versioning Design Systems", 17.09.2018. https://nathanacurtis.substack.com/p/versioning-design-systems-48cceb5ace4d
    * "Most teams adopting a systems don’t upgrade with every system release."
21. Brad Frost, "Design system versioning: single library or individual components?", 04.02.2022. https://bradfrost.com/blog/post/design-system-versioning-single-library-or-individual-components/
    * "users can unwittingly end up with multiple versions of the same component on their pages"
22. Oleksiy Kalinichenko, "Design System Usage Telemetry for Enterprise Platforms", 08.02.2024. https://www.pathtoproject.com/blog/20240208-design-system-usage-telemetry-for-enterprise-platforms.md
    * "Which teams are still on old package versions?"
    * "A wrapper is not automatically a problem."
    * Praxisblog, keine Studie.
23. Amanda Page (Salesforce), Figma Component Health, 25.03.2025. https://www.salesforce.com/blog/figma-component-health/
    * "more than 3,000 detachments in the past year"
    * Betrifft die Designseite (Figma), nicht Code.

**Nur Abstract gelesen**

24. Rachel Potvin, Josh Levenberg, "Why Google Stores Billions of Lines of Code in a Single Repository", CACM 59(7), 2016. https://research.google/pubs/why-google-stores-billions-of-lines-of-code-in-a-single-repository/
    * "Google's monolithic repository provides a common source of truth for tens of thousands of developers around the world."
    * Abstract only.

**Sekundär (nur aus Suchergebnissen anderer bekannt)**

25. Atlassian `@atlaskit/eslint-plugin-design-system` mit den Regeln `no-deprecated-imports` und `no-banned-imports` und den Changelog-Einträgen zu Deprecation-Regeln. Die Regelseite https://atlassian.design/components/eslint-plugin-design-system/no-deprecated-imports lieferte beim Abruf keinen Inhalt. Sekundär.
26. npm/cli Issue 9189: Bericht, `allow-git=root` lehne Root-Git-Abhängigkeiten ab. Sekundär, nicht geprüft.
27. shadcn Skill-Doku `skills/shadcn/cli.md`: Der alte `diff`-Befehl sei abgekündigt zugunsten von `add --diff`. Sekundär.
28. Nathan Curtis, "Design System Generations" (Medium): Adopter "can resist it once cognizant of the effort required to upgrade". Sekundär.
29. Behauptung eines Blogs, npm aktualisiere die Lockdatei nicht, wenn nur der Git-Tag in `package.json` wechselt. Sekundär, nicht geprüft.

**Gesucht und nicht gelesen**

* **EightShapes, "Versioning Design Systems":** https://eightshapes.com/articles/versioning-design-systems lieferte beim Abruf eine fremde Spam-Seite statt des Artikels. Stattdessen die Substack-Fassung gelesen (Nr. 20).
* **Dependabot, offizielle Aussage zu npm-Git-Abhängigkeiten:** In der Doku nicht gefunden.
* **`GitCommitChecker` (Dependabot):** Wie er einen Tag als neuer einstuft, ist nicht gelesen.
* **Renovate-Versionierungsmodul:** Ob `v1.2.3` mit führendem `v` als Version gilt, ist nicht gelesen.
* **jscpd FORMATS.md und Verhalten bei `node_modules`:** Nicht gelesen.
* **Omlet und Figma, "How to prevent drift in your design system":** Gesucht, nicht gelesen (Herstellerseiten).
* **GitHub Docs, Seite "Enforcing dependency review across an organization":** Gesehen, nicht gelesen.
* **Studien mit Messungen zu den Kosten von Komponentenkopien oder Versionsrückstand:** Gesucht, keine gefunden.
