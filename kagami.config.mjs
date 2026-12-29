/**
 * This repository, as kagami sees it.
 *
 * The kit has one surface a person looks at: the gallery, where every component
 * stands in every state. So every change that reaches a component or the theme
 * owes a run against the gallery, and a change to docs or to the checks owes
 * none. There are no personas, accounts or API here; the products that consume
 * the kit are where people walk.
 */
export default {
  /**
   * The components and the styles are the gallery: it draws nothing else, and
   * nothing else here draws them. A file on no surface asks for no pictures, so
   * `shared` or `tokensOnly` would let a changed component or colour pass
   * without them.
   */
  surfaces: [[/^(gallery|src|css)\/|^theme-init\.js$/, 'gallery']],

  /** What can move any of it without being a file of it. */
  shared: [/^package\.json$/],

  ignored: [
    /^skills\//,
    /^e2e\//,
    /^gates\//,
    /^tools\//,
    /^dist\//,
    /^(playwright|vitest)\.config\.ts$/,
    /^tsconfig(\.build)?\.json$/,
    /^\.npmrc$/,
    /^LICENSE$/,
    // The Renovate preset the products extend.
    /^default\.json$/,
  ],

  /**
   * `[pattern, reason]`: what every product takes over, or what acts the moment
   * it is merged. A branch that touches one works in a packet, and the packet
   * says what is decided there and on what it rests.
   *
   * Not here: a single component, whose change shows in the pictures and reaches
   * a product with its next version; `package.json` and the workflows, because
   * the updates of packages and actions touch them and carry no packet.
   */
  highPaths: [
    [/^(css\/|theme-init\.js$)/, 'colours, sizes, distances and fonts of every product'],
    [/^src\/index\.ts$/, 'what products may import: a name they use cannot be taken back without breaking them'],
    [/^tools\//, 'the checks that run in the CI of every product, and can stop its work'],
    [/^default\.json$/, 'the update rules the products read from main, in force with the merge and without a version'],
    [/^\.github\/actions\//, 'handles the key to the private framework'],
  ],

  /** The commit the framework's gates were adopted at; history before it is not judged. */
  adoptedAt: 'a1eccffee9323d198f504eb4549a3a78dff9e515',

  normative: [
    /^gates\//,
    /^tools\//,
    /^docs\/rules\//,
    /^docs\/(dependency-policy\.md|copy\.json)$/,
    /^renovate\.json$/,
    /^kagami\.config\.mjs$/,
  ],

  /** How packages are updated: how often, after what wait, and by whom. */
  dependencies: { policy: 'docs/dependency-policy.md' },

  /**
   * Whose review approves a specification. check-approval looks for that review
   * on the pull request the status line names, on the text as it stands. A
   * specification that says "derived, not separately approved" claims none.
   */
  sponsors: ['SebiShepherd'],
  docs: { approved: /\bstatus:(?!.*\bnot separately approved\b).*\bapproved\b/i },

  /** Where the sources of a rule are written down. */
  references: ['docs/research', 'docs/specs'],

  /**
   * The kit's decisions on its own words, `src/labels.tsx`, and on the gallery's
   * samples.
   *
   * No `catalogue` beside it. kagami reads texts from JSON files, one per
   * language, and refuses a text in a component. The kit ships English words only,
   * some of them functions ("3/12 selected"), and a product hands in its own
   * through `LabelsProvider`, from its own catalogue. The gallery is samples: of
   * 640 texts the check would refuse, 507 stand there, and nobody translates them.
   * Decided again when kagami has a rule for a library, at the latest on
   * 2027-03-31.
   */
  copy: 'docs/copy.json',

  visual: {
    command: ['npx', 'playwright', 'test', 'e2e/states.spec.ts', '--grep', '@visual'],
    resultsDir: 'test-results',
    baselinesDir: 'e2e/states.spec.ts-snapshots',
    // What Playwright 1.64 prints when it compared: kagami's own patterns are
    // from an older one, and would file a deviation as a run that broke.
    comparedPatterns: [/of all image pixels\) are different/, /Expected an image \d+px by/, /snapshot doesn't exist/i],
    updateHint: 'npm run baselines, and commit the result in the same change',
    frames: [
      [390, 844],
      [1280, 720],
    ],
    // One pair and no more: the examples below show every state. It stays
    // because from examples alone a changed component without pictures would
    // pass while `refuse` is not set (e2e/states.spec.ts).
    pairs: [
      {
        surface: 'gallery',
        state: 'shell',
        narrow: 'shell-narrow-chromium-linux.png',
        wide: 'shell-wide-chromium-linux.png',
      },
    ],
    /**
     * Every component in every state, narrow and wide, light and dark, drawn
     * before and after a change. Each state is drawn in a fresh checkout, a
     * second time in the same one.
     */
    examples: {
      command: ['sh', '-c', '[ -d node_modules ] || npm ci --no-audit --no-fund; npm run examples'],
      /** `node <kagami>/tools/planted.mjs` plants these and counts what is found. */
      planted: [
        {
          kind: 'error view',
          file: 'src/Upload.tsx',
          from: 'className="mt-0.5 max-w-read text-danger"',
          to: 'className="mt-0.5 max-w-read text-subtle"',
          shows: ['uploads'],
        },
        {
          kind: 'open menu',
          file: 'src/AccountMenu.tsx',
          from: 'text-xs uppercase tracking-wide text-subtle',
          to: 'text-xs uppercase tracking-wide text-accent',
          shows: ['account-menu'],
        },
        {
          kind: 'locked button',
          file: 'src/Button.tsx',
          from: "const DISABLED_FILL = 'disabled:bg-border';",
          to: "const DISABLED_FILL = 'disabled:bg-accent-wash';",
          shows: ['buttons', 'pager'],
        },
        {
          kind: 'dark colour',
          file: 'css/wavingui.css',
          from: '--color-brand-tile: #ffffff;',
          to: '--color-brand-tile: #ffd9a0;',
          shows: ['brand-mark', 'shell', 'rail-beside-page', 'frame', 'auth-frame'],
        },
        {
          // There is no server here: the kit's own words stand for its messages.
          // No example shows this one, so it has to come out as a gap.
          kind: 'message of the server',
          file: 'src/labels.tsx',
          from: "notCopied: 'Could not copy',",
          to: "notCopied: 'Copying did not work',",
          shows: [],
        },
      ],
    },
  },

  /** Nobody walks the gallery: a run compares and photographs it (CLAUDE.md). */
  unwalked: {
    gallery: 'A page of samples: nobody has a task on it. People walk the products that use the kit.',
  },
  catalogueRoots: ['.'],
  preflight: [],
  product: {
    description: 'the gallery of a component library: every component in every state, on one page',
    signInPath: null,
  },
  api: { signIn: null, session: null },
  graph: { command: null },
};
