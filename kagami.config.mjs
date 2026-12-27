import states from './e2e/states.json' with { type: 'json' };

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

  /** The commit the framework's gates were adopted at; history before it is not judged. */
  adoptedAt: 'f9de5a15620a78855fa9d1bf75d289d1eb5ba7c9',

  normative: [/^gates\//, /^tools\//, /^docs\/rules\//, /^kagami\.config\.mjs$/],

  /** Where the sources of a rule are written down. */
  references: ['docs/research', 'docs/specs'],

  visual: {
    command: ['npx', 'playwright', 'test', '--grep', '@visual'],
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
    pairs: Object.keys(states).map((state) => ({
      surface: 'gallery',
      state,
      narrow: `${state}-narrow-chromium-linux.png`,
      wide: `${state}-wide-chromium-linux.png`,
    })),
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
