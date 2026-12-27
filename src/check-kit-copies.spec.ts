// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

/**
 * `tools/check-kit-copies.mjs` run over a fixture product, against the built
 * `dist/` beside it, as a product runs it (spec 0008, D1).
 */
const TOOL = fileURLToPath(new URL('../tools/check-kit-copies.mjs', import.meta.url));
const fixtures: string[] = [];
afterAll(() => fixtures.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

const ROW_COPY = 'export function Row() {\n  return null;\n}\n';

function check(files: Record<string, string>, localCopies?: unknown[]) {
  const dir = mkdtempSync(join(tmpdir(), 'kit-copies-'));
  fixtures.push(dir);
  const pkg = {
    name: 'fixture',
    dependencies: { '@wavingeye/ui': 'github:SebiShepherd/wavingui#v9.9.9' },
    ...(localCopies ? { wavingui: { localCopies } } : {}),
  };
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), text);
  }
  const run = spawnSync(process.execPath, [TOOL, ...Object.keys(files)], { cwd: dir, encoding: 'utf8' });
  return { status: run.status, output: run.stdout + run.stderr };
}

describe('check-kit-copies', () => {
  it('fires on a planted copy of a kit component, naming file, line, export and version', () => {
    const { status, output } = check({ 'src/settings.tsx': `const x = 1;\n${ROW_COPY}` });
    expect(status).toBe(1);
    expect(output).toContain('src/settings.tsx:2  declares Row');
    expect(output).toContain('@wavingeye/ui v9.9.9');
  });

  it('fires on a file named after a component module that imports nothing of it', () => {
    const { status, output } = check({ 'src/Toast.tsx': 'export function Notice() {\n  return null;\n}\n' });
    expect(status).toBe(1);
    expect(output).toContain('src/Toast.tsx:1  is named after the kit component Toast');
  });

  it('stays silent on a wrapper that imports what it is named after', () => {
    const wrapper = [
      "import { Toast as KitToast, type ToastRequest } from '@wavingeye/ui';",
      'export function Toast(props: ToastRequest) {',
      '  return KitToast;',
      '}',
      '',
    ].join('\n');
    const { status, output } = check({ 'src/Toast.tsx': wrapper });
    expect(output).toContain('No local copies');
    expect(status).toBe(0);
  });

  it('leaves a lower case helper that shares a kit name alone', () => {
    expect(check({ 'src/names.ts': 'export const initial = (s: string) => s[0];\n' }).status).toBe(0);
  });

  it('accepts a dated exception within 31 days', () => {
    const entry = { name: 'Row', file: 'src/settings.tsx', reason: 'fixture', until: day(10) };
    expect(check({ 'src/settings.tsx': ROW_COPY }, [entry]).status).toBe(0);
  });

  it('fires on an expired exception', () => {
    const entry = { name: 'Row', file: 'src/settings.tsx', reason: 'fixture', until: day(-1) };
    const { status, output } = check({ 'src/settings.tsx': ROW_COPY }, [entry]);
    expect(status).toBe(1);
    expect(output).toContain(`Row in src/settings.tsx: expired on ${day(-1)}`);
  });

  it('fires on an exception 40 days ahead', () => {
    const entry = { name: 'Row', file: 'src/settings.tsx', reason: 'fixture', until: day(40) };
    const { status, output } = check({ 'src/settings.tsx': ROW_COPY }, [entry]);
    expect(status).toBe(1);
    expect(output).toContain('more than 31 days ahead');
  });

  it('fires on an exception without a reason', () => {
    const entry = { name: 'Row', file: 'src/settings.tsx', until: day(10) };
    const { status, output } = check({ 'src/settings.tsx': ROW_COPY }, [entry]);
    expect(status).toBe(1);
    expect(output).toContain('needs reason');
  });

  const box = (classes: string, tag = 'p') => ({ 'src/settings.tsx': `export const Saved = () => <${tag} className="${classes}">Saved.</${tag}>;\n` });

  it('fires on a message box drawn by hand, also behind a condition', () => {
    const { status, output } = check(box('mt-4 rounded-field bg-danger-wash px-3.5 py-2.5 text-sm text-danger'));
    expect(status).toBe(1);
    expect(output).toContain('src/settings.tsx:1  draws a message box of its own');
    const toned = "export const Saved = ({ ok }: { ok: boolean }) => <div className={`rounded-card px-4 ${ok ? 'bg-success-wash' : 'bg-danger-wash'}`}>Saved.</div>;\n";
    expect(check({ 'src/settings.tsx': toned }).status).toBe(1);
  });

  it.each([
    ['a badge', box('rounded-pill bg-success-wash px-2.5 text-xs', 'span')],
    ['an icon tile', box('grid h-9 w-9 rounded-field bg-accent-wash text-accent', 'div')],
    ['a wash under the pointer', box('rounded-field px-3 py-2 hover:bg-danger-wash', 'div')],
    ['a chosen row', box('rounded-[10px] bg-accent-wash px-2.5 py-2', 'button')],
  ])('stays silent on %s', (_, files) => {
    expect(check(files).status).toBe(0);
  });

  it('takes a dated exception for a box under the name Notice', () => {
    const files = box('rounded-field bg-warning-wash px-3.5 py-2.5', 'div');
    expect(check(files, [{ name: 'Notice', file: 'src/settings.tsx', reason: 'moves with the next packet', until: day(20) }]).status).toBe(0);
  });
});
