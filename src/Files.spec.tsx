import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Breadcrumb } from './Breadcrumb';
import { Dialog } from './Dialog';
import { FileList } from './FileList';
import { LabelsProvider } from './labels';
import { FileDrop, UploadButton, UploadList } from './Upload';

/** Spec 0001, v0.9.0: the parts WavingPanel v2 N1 needs. */
describe('Breadcrumb', () => {
  const trail = [
    { label: 'lab.sunny.example', href: '/f' },
    { label: 'assets', href: '/f?p=assets' },
    { label: 'img', href: '/f?p=assets/img' },
    { label: 'icons', href: '/f?p=assets/img/icons' },
  ];

  it('links every level above, marks the current one and folds only the middle', () => {
    render(<Breadcrumb label="Path" items={trail} />);
    const nav = screen.getByRole('navigation', { name: 'Path' });
    expect(nav.querySelectorAll('li')).toHaveLength(4);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/f',
      '/f?p=assets',
      '/f?p=assets/img',
    ]);
    expect(screen.getByText('icons').closest('[aria-current]')?.getAttribute('aria-current')).toBe('page');
    // Only "assets" sits between the first and the parent.
    const folded = [...nav.querySelectorAll('li')].filter((li) => li.className.includes('hidden'));
    expect(folded.map((li) => li.textContent)).toEqual(['assets']);
  });

  it('folds nothing in a trail of three', () => {
    render(<Breadcrumb label="Path" items={trail.slice(0, 3)} />);
    expect(document.querySelectorAll('li.hidden')).toHaveLength(0);
    expect(screen.queryByText('…')).toBeNull();
  });
});

describe('FileList', () => {
  const entries = [
    {
      key: 'img',
      name: 'img',
      kind: 'folder' as const,
      href: '/f?p=img',
      modified: '2026-12-03',
    },
    {
      key: 'index',
      name: 'index.html',
      kind: 'file' as const,
      size: '4.2 KB',
      modified: '2026-12-04',
      actions: <button type="button">Delete index.html</button>,
    },
  ];

  it('names kind, size and date for a screen reader, in the product words', () => {
    render(
      <LabelsProvider
        labels={{
          folder: 'Ordner',
          file: 'Datei',
          size: 'Größe',
          modified: 'Geändert',
        }}
      >
        <FileList label="Dateien" entries={entries} empty="Leer" />
      </LabelsProvider>,
    );
    const items = screen.getByRole('list', { name: 'Dateien' }).querySelectorAll('li');
    expect(items).toHaveLength(2);
    expect(screen.getByRole('img', { name: 'Ordner' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'img' }).getAttribute('href')).toBe('/f?p=img');
    expect(items[1]?.textContent).toContain('Größe 4.2 KB');
    expect(items[1]?.textContent).toContain('Geändert 2026-12-04');
    expect(screen.getByRole('button', { name: 'Delete index.html' })).toBeTruthy();
  });

  it('replaces the list when empty or failed', () => {
    const { rerender } = render(<FileList label="Files" entries={[]} empty="This folder is empty." />);
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByText('This folder is empty.')).toBeTruthy();
    rerender(<FileList label="Files" entries={entries} empty="" error="Could not read the folder." />);
    expect(screen.getByRole('alert').textContent).toBe('Could not read the folder.');
  });
});

describe('FileList with a selection', () => {
  const names = ['img', 'a.html', 'b.html', 'c.html', 'elsewhere'];
  const entries = names.map((name) => ({
    key: name,
    name,
    kind: name === 'img' ? ('folder' as const) : ('file' as const),
    actions: <button type="button">{`Delete ${name}`}</button>,
    ...(name === 'elsewhere' ? { selectable: false } : {}),
  }));
  function Sample({ dialog = false }: { readonly dialog?: boolean }) {
    const [keys, onChange] = useState<ReadonlySet<string>>(new Set());
    return (
      <>
        <FileList label="Files" entries={entries} empty="" selection={{ keys, onChange }} />
        {dialog && (
          <Dialog title="Ask" onClose={() => undefined}>
            <button type="button">Fine</button>
          </Dialog>
        )}
      </>
    );
  }
  const box = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name });
  const chosen = () => names.slice(0, 4).filter((name) => box(`Select ${name}`).checked);

  it('has no box without it', () => {
    render(<FileList label="Files" entries={entries} empty="" />);
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
  });

  it('gives every entry a box but the one nothing can be done with, and says the count', () => {
    render(<Sample />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(5);
    expect(screen.queryByRole('checkbox', { name: 'Select elsewhere' })).toBeNull();
    fireEvent.click(box('Select a.html'));
    expect(chosen()).toEqual(['a.html']);
    expect(box('Select all').indeterminate).toBe(true);
    expect(screen.getByRole('status').textContent).toBe('1/4 selected');
  });

  it('takes all with the box above, and puts all down with it', () => {
    render(<Sample />);
    fireEvent.click(box('Select a.html'));
    fireEvent.click(box('Select all'));
    expect(chosen()).toEqual(['img', 'a.html', 'b.html', 'c.html']);
    expect(screen.getByRole('status').textContent).toBe('4/4 selected');
    fireEvent.click(box('Select all'));
    expect(chosen()).toEqual([]);
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('takes everything between two boxes with shift, in both directions', () => {
    render(<Sample />);
    fireEvent.click(box('Select c.html'));
    fireEvent.click(box('Select a.html'), { shiftKey: true });
    expect(chosen()).toEqual(['a.html', 'b.html', 'c.html']);
    fireEvent.click(box('Select b.html'), { shiftKey: true });
    expect(chosen()).toEqual(['c.html']);
  });

  it("switches the entries' own actions off while something is selected", () => {
    render(<Sample />);
    const actions = () => screen.getByText('Delete a.html').parentElement!;
    expect(actions().hasAttribute('inert')).toBe(false);
    fireEvent.click(box('Select b.html'));
    expect(actions().hasAttribute('inert')).toBe(true);
    fireEvent.click(box('Select b.html'));
    expect(actions().hasAttribute('inert')).toBe(false);
  });

  it('puts the selection down with Escape, but leaves Escape to an open dialog', () => {
    const { rerender } = render(<Sample />);
    fireEvent.click(box('Select b.html'));
    rerender(<Sample dialog />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(chosen()).toEqual(['b.html']);
    rerender(<Sample />);
  });

  it('puts the selection down with Escape', () => {
    render(<Sample />);
    fireEvent.click(box('Select b.html'));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(chosen()).toEqual([]);
  });
});

describe('UploadButton and FileDrop', () => {
  const file = new File(['<p>hi</p>'], 'index.html', { type: 'text/html' });

  it('hands over the chosen files and clears the input', () => {
    const onFiles = vi.fn();
    render(
      <UploadButton onFiles={onFiles} multiple>
        Upload
      </UploadButton>,
    );
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    expect(input.multiple).toBe(true);
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
    expect(input.value).toBe('');
  });

  it('takes a drop that carries files and ignores one that does not', () => {
    const onFiles = vi.fn();
    render(
      <FileDrop onFiles={onFiles} hint="Drop to upload">
        <p>list</p>
      </FileDrop>,
    );
    const area = screen.getByText('list').parentElement!;
    fireEvent.dragEnter(area, {
      dataTransfer: { types: ['Files'], files: [] },
    });
    expect(document.querySelector('[data-drop-hint]')).not.toBeNull();
    fireEvent.drop(area, { dataTransfer: { types: ['Files'], files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
    expect(document.querySelector('[data-drop-hint]')).toBeNull();
    fireEvent.drop(area, {
      dataTransfer: { types: ['text/plain'], files: [] },
    });
    expect(onFiles).toHaveBeenCalledTimes(1);
  });
});

describe('UploadList', () => {
  it('shows progress, arrival and the reason for a failure', () => {
    render(
      <UploadList
        label="Uploads"
        items={[
          { key: 'a', name: 'hero.webp', state: 'uploading', progress: 0.4 },
          { key: 'b', name: 'index.html', state: 'done' },
          {
            key: 'c',
            name: 'x.php',
            state: 'error',
            error: 'This file type is not allowed.',
          },
        ]}
      />,
    );
    const bar = screen.getByRole('progressbar', {
      name: 'hero.webp',
    }) as HTMLProgressElement;
    expect(bar.value).toBeCloseTo(0.4);
    expect(screen.getByText(', Uploaded')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('This file type is not allowed.');
  });
});
