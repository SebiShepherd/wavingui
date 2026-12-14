import { fireEvent, render, screen } from '@testing-library/react';
import { LabelsProvider } from './labels';
import { Pager } from './Pager';

/** Spec 0007, WavingPanel v2 P1: the range in words, one step either way, nothing for one page. */
describe('Pager', () => {
  const noop = () => undefined;

  it('renders nothing when every entry fits on one page', () => {
    const { container } = render(<Pager offset={0} pageSize={50} total={50} onNewer={noop} onOlder={noop} />);
    expect(container.innerHTML).toBe('');
  });

  it('says which entries are shown and steps either way', () => {
    const older = vi.fn();
    render(<Pager offset={0} pageSize={50} total={1284} onNewer={noop} onOlder={older} />);
    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeTruthy();
    expect(screen.getByText('Entries 1 to 50 of 1,284')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Newer' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Older' }));
    expect(older).toHaveBeenCalledTimes(1);
  });

  it('ends on the last page with Older disabled, in the product words', () => {
    render(
      <LabelsProvider
        labels={{
          pagerRange: (first, last, total) => `Einträge ${first} bis ${last} von ${total.toLocaleString('de-DE')}`,
          newer: 'Neuere',
          older: 'Ältere',
        }}
      >
        <Pager offset={100} pageSize={50} total={120} onNewer={noop} onOlder={noop} />
      </LabelsProvider>,
    );
    expect(screen.getByText('Einträge 101 bis 120 von 120')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Ältere' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Neuere' }) as HTMLButtonElement).disabled).toBe(false);
  });
});
