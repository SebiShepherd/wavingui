import { fireEvent, render, screen } from '@testing-library/react';
import { Breadcrumb } from './Breadcrumb';
import { FileList } from './FileList';
import { LabelsProvider } from './labels';
import { FileDrop, UploadButton, UploadList } from './Upload';

/** Spec 0001, v0.9.0: the parts WavingPanel v2 N1 needs. */
describe('Breadcrumb', () => {
  const trail = [
    { label: 'lab.wavingeye.com', href: '/f' },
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
