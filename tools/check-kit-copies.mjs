#!/usr/bin/env node
/**
 * A product's own copy of a kit component, found before it drifts.
 *
 * A component copied into a product stops receiving the kit's fixes on the day
 * it is copied, and nothing says so: the product still builds, the copy still
 * looks right, and the next kit release fixes everything but it. Only the kit
 * knows which names and files are its own, and that knowledge changes with
 * every version, so the check ships in the package and reads the version
 * installed beside it (spec 0008, D1):
 *
 *   node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs [files...]
 *
 * With no arguments it reads every tracked `.ts`/`.tsx` file outside specs,
 * tests, `e2e/` and `dist/`, as `check-ui-text.mjs` does.
 *
 * Nothing is listed by hand. The kit's exports come from TypeScript's checker
 * over `../dist/index.d.ts`, and the component modules are the files that
 * index re-exports whose name starts with a capital letter. It flags:
 *
 * 1. A file named after a component module (`Toast.tsx`), unless it imports
 *    from `@wavingeye/ui` at least one export of that module: a wrapper.
 * 2. A top level `function`, `class`, `const`, `let` or `var` named like a
 *    value export of the kit that starts with a capital letter or `use`
 *    (`Row`, `FOCUS_RING`, `useToast`), unless the same file imports that name
 *    from `@wavingeye/ui`, renamed or not: a wrapper. Lower case helpers
 *    (`initial`) collide by accident and are left alone.
 * 3. An element that draws the kit's message box itself: a `className` with a
 *    wash of the four tones as its ground, a field's or card's corners and a
 *    padding of its own, on a `div`, `p`, `section` or `aside` with something in
 *    it. That is `Notice` (spec 0009). A badge or a pill has other corners, an
 *    icon's tile no padding, a wash under the pointer a prefix (`hover:`).
 *
 * An exception for a box names `Notice`.
 *
 * An exception is an entry in the product's `package.json`, under
 * `wavingui.localCopies`, with `name`, `file`, `reason` and `until`. `until` may
 * not be in the past nor more than 31 days ahead: "Exceptions <1 month are
 * always approved" (Google's One Version Rule,
 * https://opensource.google/docs/thirdparty/oneversion/, read 2026-12-18), and
 * a longer one is the sponsor's, written again each month.
 *
 * It does not compare source text: a copy renamed on purpose passes.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const KIT = '@wavingeye/ui';
const MAX_DAYS = 31;
const DAY_MS = 24 * 60 * 60 * 1000;

const kitRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(kitRoot, 'dist');
const entry = join(dist, 'index.d.ts');

// The kit's exports, from the version installed beside this file. Only its own
// declarations are read: react's types and the standard library would add
// seconds and no name.
const program = ts.createProgram(
  readdirSync(dist).filter((file) => file.endsWith('.d.ts')).map((file) => join(dist, file)),
  { noEmit: true, noLib: true, noResolve: true, types: [] },
);
const checker = program.getTypeChecker();
const exportsOf = (file) => {
  const source = program.getSourceFile(file);
  const module = source && checker.getSymbolAtLocation(source);
  return module ? checker.getExportsOfModule(module) : [];
};
const real = (symbol) =>
  symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
const values = new Set(
  exportsOf(entry)
    .filter((symbol) => real(symbol).flags & ts.SymbolFlags.Value)
    .map((symbol) => symbol.name),
);
/** Component module name to the names it exports. */
const components = new Map();
for (const statement of program.getSourceFile(entry).statements) {
  if (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier) continue;
  const name = basename(statement.moduleSpecifier.text).replace(/\.js$/, '');
  if (!/^[A-Z]/.test(name)) continue;
  components.set(name, new Set(exportsOf(join(dist, `${name}.d.ts`)).map((s) => s.name)));
}

// The product: its package.json sits where the check runs.
const product = existsSync('package.json') ? JSON.parse(readFileSync('package.json', 'utf8')) : {};
const pin =
  { ...product.devDependencies, ...product.dependencies }[KIT]?.split('#')[1] ??
  JSON.parse(readFileSync(join(kitRoot, 'package.json'), 'utf8')).version;
const kitVersion = `${KIT} ${pin}`;

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : execFileSync('git', ['ls-files', '*.tsx', '*.ts'], { encoding: 'utf8' })
      .split('\n')
      .filter(Boolean)
      .filter(
        (file) => !/\.(spec|test)\.tsx?$|\.d\.ts$|(^|\/)(e2e|dist|node_modules)\//.test(file),
      );

const here = (file) => relative('.', resolve(file));
const { exceptions, broken } = readExceptions(product.wavingui?.localCopies ?? []);

const found = [];
for (const file of files) {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const imported = kitImports(source);
  const stem = basename(file).replace(/\.tsx?$/, '');
  const own = components.get(stem);
  if (own && ![...imported].some((name) => own.has(name))) {
    found.push({ file, line: 1, name: stem, what: `is named after the kit component ${stem} and imports none of its exports` });
  }
  for (const { name, node } of topLevelNames(source)) {
    if (!values.has(name) || !/^[A-Z]|^use/.test(name) || imported.has(name)) continue;
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    found.push({ file, line: line + 1, name, what: `declares ${name}, which the kit exports` });
  }
  for (const { line } of values.has('Notice') ? drawnBoxes(source) : []) {
    found.push({ file, line, name: 'Notice', what: 'draws a message box of its own, which is Notice in the kit' });
  }
}

const copies = found.filter(
  ({ file, name }) => !exceptions.some((e) => e.name === name && here(e.file) === here(file)),
);

if (copies.length > 0 || broken.length > 0) {
  if (copies.length > 0) {
    console.error(`\nA product's own version of what ${kitVersion} provides:\n`);
    for (const { file, line, what } of copies) console.error(`  ${file}:${line}  ${what}`);
    console.error(
      [
        '',
        'A copy misses every fix the kit ships after the day it was made. Three ways out:',
        `  1. use the kit's export: import it from '${KIT}' and delete the copy;`,
        '  2. rename the product\'s own thing, if it is not the kit\'s component;',
        '     (a message box: docs/rules/messages.md says which message takes which form);',
        '  3. add a dated exception to package.json, at most 31 days ahead:',
        '     "wavingui": { "localCopies": [{ "name": "Row", "file": "src/settings.tsx",',
        '       "reason": "why the kit\'s Row does not fit yet", "until": "YYYY-MM-DD" }] }',
      ].join('\n'),
    );
  }
  if (broken.length > 0) {
    console.error('\nExceptions in package.json that do not hold:\n');
    for (const line of broken) console.error(`  ${line}`);
  }
  console.error('\nWhy, and the rules: docs/specs/0008-kit-drift.md in @wavingeye/ui.\n');
  process.exit(1);
}

console.log(
  `No local copies of kit components: ${files.length} file(s) read against ${kitVersion} ` +
    `(${values.size} values, ${components.size} component modules).`,
);

/** The original names this file imports from the kit, type imports included. */
function kitImports(source) {
  const names = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== KIT) continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) names.add((element.propertyName ?? element.name).text);
  }
  return names;
}

/** Elements that draw a message box with classes: ground, corners and padding together. */
function drawnBoxes(source) {
  const boxes = [];
  const visit = (node) => {
    if (ts.isJsxElement(node) && ['div', 'p', 'section', 'aside'].includes(node.openingElement.tagName.getText(source))) {
      const attribute = node.openingElement.attributes.properties.find(
        (a) => ts.isJsxAttribute(a) && a.name.getText(source) === 'className',
      );
      const classes = attribute?.initializer?.getText(source).split(/[\s"'`{}$()?]+/) ?? [];
      const has = (pattern) => classes.some((name) => pattern.test(name));
      if (has(/^bg-(accent|success|warning|danger)-wash$/) && has(/^rounded-(field|card|bubble|md|lg|xl|\[)/) && has(/^p[xy]?-/)) {
        boxes.push({ line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return boxes;
}

/** Names declared at the top of a file: functions, classes and variables. */
function topLevelNames(source) {
  const names = [];
  for (const statement of source.statements) {
    if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name) {
      names.push({ name: statement.name.text, node: statement.name });
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) {
          names.push({ name: declaration.name.text, node: declaration.name });
        }
      }
    }
  }
  return names;
}

/** Valid exceptions, and a line for each one that does not hold. */
function readExceptions(entries) {
  const today = Date.parse(new Date().toISOString().slice(0, 10));
  const exceptions = [];
  const broken = [];
  if (!Array.isArray(entries)) return { exceptions, broken: ['wavingui.localCopies is not a list'] };
  for (const entry of entries) {
    const label = `${entry?.name ?? '?'} in ${entry?.file ?? '?'}`;
    const missing = ['name', 'file', 'reason', 'until'].filter(
      (field) => typeof entry?.[field] !== 'string' || entry[field].trim() === '',
    );
    if (missing.length > 0) {
      broken.push(`${label}: needs ${missing.join(', ')}`);
      continue;
    }
    const until = /^\d{4}-\d{2}-\d{2}$/.test(entry.until) ? Date.parse(entry.until) : NaN;
    if (Number.isNaN(until)) {
      broken.push(`${label}: until "${entry.until}" is not a date like 2027-01-15`);
    } else if (until < today) {
      broken.push(`${label}: expired on ${entry.until}`);
    } else if (until - today > MAX_DAYS * DAY_MS) {
      broken.push(`${label}: until ${entry.until} is more than ${MAX_DAYS} days ahead`);
    } else {
      exceptions.push(entry);
    }
  }
  return { exceptions, broken };
}
