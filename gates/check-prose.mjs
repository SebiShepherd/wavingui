#!/usr/bin/env node
/**
 * The UI-text rule (tools/check-ui-text.mjs) for the kit's own decision prose:
 * specs and research. No em dash, no en dash, no spaced hyphen used as a dash.
 * Code spans are skipped, a command line is not a sentence.
 */
import { readFileSync, readdirSync } from 'node:fs';

const DIRS = ['docs/specs', 'docs/research'];
const OFFENCES = [
  [/—/, 'an em dash'],
  [/–/, 'an en dash'],
  [/\S - \S/, 'a spaced hyphen used as a dash'],
];

const found = [];
for (const dir of DIRS) {
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const file = `${dir}/${name}`;
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        const prose = line.replace(/`[^`]*`/g, '');
        const hit = OFFENCES.find(([pattern]) => pattern.test(prose));
        if (hit) found.push(`  ${file}:${i + 1}  ${hit[1]}\n    ${line.trim().slice(0, 110)}`);
      });
  }
}

if (found.length > 0) {
  console.error(`\nProse written with a dash the house style refuses:\n\n${found.join('\n')}\n`);
  process.exit(1);
}
console.log(`Spec and research prose is dash-free: ${DIRS.join(', ')}.`);
