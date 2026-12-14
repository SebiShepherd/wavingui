import { fireEvent, render, screen, within } from '@testing-library/react';
import { Table, type TableColumn } from './Table';

interface Session {
  readonly id: string;
  readonly device: string;
  readonly started: number;
}

const rows: Session[] = [
  { id: 'a', device: 'Laptop', started: 2 },
  { id: 'b', device: 'Phone', started: 3 },
  { id: 'c', device: 'Tablet', started: 1 },
];

const columns: TableColumn<Session>[] = [
  { key: 'device', header: 'Device', cell: (s) => s.device, rowHeader: true, sort: (a, b) => a.device.localeCompare(b.device) },
  { key: 'started', header: 'Started', cell: (s) => String(s.started), align: 'end', sort: (a, b) => a.started - b.started },
  { key: 'actions', header: 'Actions', cell: (s) => <button type="button">End {s.device}</button>, headerHidden: true },
];

const devices = () => screen.getAllByRole('rowheader').map((cell) => cell.textContent);

/**
 * What is asserted is spec 0002: a native, named table (TB1, TB2) in a
 * focusable named region (TB3), sorting that says which column it sorts by
 * (TB4), a read but hidden actions header (TB5), and the states (TB6).
 */
describe('Table', () => {
  it('is a native table named by its caption, inside a focusable region of the same name', () => {
    render(<Table label="Sessions" columns={columns} rows={rows} rowKey={(s) => s.id} empty="None" />);
    expect(screen.getByRole('table', { name: 'Sessions' })).toBeTruthy();
    const region = screen.getByRole('region', { name: 'Sessions' });
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
  });

  it('applies the default sort and marks only that column with aria-sort', () => {
    render(
      <Table
        label="Sessions"
        columns={columns}
        rows={rows}
        rowKey={(s) => s.id}
        empty="None"
        defaultSort={{ key: 'started', direction: 'descending' }}
      />,
    );
    expect(devices()).toEqual(['Phone', 'Laptop', 'Tablet']);
    const headers = screen.getAllByRole('columnheader');
    expect(headers[1]?.getAttribute('aria-sort')).toBe('descending');
    expect(headers[0]?.hasAttribute('aria-sort')).toBe(false);
  });

  it('sorts ascending on the first press of another column and flips on the second', () => {
    render(<Table label="Sessions" columns={columns} rows={rows} rowKey={(s) => s.id} empty="None" />);
    expect(devices()).toEqual(['Laptop', 'Phone', 'Tablet']);
    fireEvent.click(screen.getByRole('button', { name: 'Device' }));
    expect(devices()).toEqual(['Laptop', 'Phone', 'Tablet']);
    fireEvent.click(screen.getByRole('button', { name: 'Device' }));
    expect(devices()).toEqual(['Tablet', 'Phone', 'Laptop']);
  });

  it('keeps the actions header for assistive technology and gives each action its row', () => {
    render(<Table label="Sessions" columns={columns} rows={rows} rowKey={(s) => s.id} empty="None" />);
    const header = screen.getAllByRole('columnheader')[2];
    expect(header?.textContent).toBe('Actions');
    expect(within(header as HTMLElement).queryByRole('button')).toBeNull();
    expect(screen.getByRole('button', { name: 'End Phone' })).toBeTruthy();
  });

  it('replaces the body with the product words when empty, and with an alert on error', () => {
    const { rerender } = render(
      <Table label="Sessions" columns={columns} rows={[]} rowKey={(s) => s.id} empty="No sessions yet" />,
    );
    expect(screen.getByText('No sessions yet')).toBeTruthy();
    rerender(
      <Table label="Sessions" columns={columns} rows={rows} rowKey={(s) => s.id} empty="None" error="Could not load" />,
    );
    expect(screen.getByRole('alert').textContent).toBe('Could not load');
    expect(screen.queryByRole('rowheader')).toBeNull();
  });

  it('marks itself busy while loading and shows no rows', () => {
    render(<Table label="Sessions" columns={columns} rows={rows} rowKey={(s) => s.id} empty="None" loading />);
    expect(screen.getByRole('region', { name: 'Sessions' }).getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByRole('rowheader')).toBeNull();
  });

  it('gives a column its width through a colgroup, and adds none when no column has one', () => {
    const sized = columns.map((c) => (c.key === 'started' ? { ...c, width: '9rem' } : c));
    const { container, rerender } = render(<Table label="Sessions" columns={sized} rows={rows} rowKey={(s) => s.id} empty="None" />);
    const cols = container.querySelectorAll('colgroup col');
    expect(cols).toHaveLength(3);
    expect((cols[1] as HTMLElement).style.width).toBe('9rem');
    expect((cols[0] as HTMLElement).style.width).toBe('');
    rerender(<Table label="Sessions" columns={columns} rows={rows} rowKey={(s) => s.id} empty="None" />);
    expect(container.querySelector('colgroup')).toBeNull();
  });
});
