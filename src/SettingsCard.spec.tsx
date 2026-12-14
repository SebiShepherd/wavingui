import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Row, RowList, SettingsCard } from './SettingsCard';

describe('SettingsCard', () => {
  it('names itself by its title and says what it holds', () => {
    render(
      <SettingsCard icon={<svg aria-hidden />} title="Where you are signed in" description="Every session this account holds.">
        <p>body</p>
      </SettingsCard>,
    );
    expect(screen.getByRole('heading', { name: 'Where you are signed in' })).toBeTruthy();
    expect(screen.getByText('Every session this account holds.')).toBeTruthy();
    expect(screen.getByText('body')).toBeTruthy();
  });
});

describe('RowList and Row', () => {
  function sessions() {
    return render(
      <RowList label="Your sessions">
        <Row primary="Linux" secondary="Firefox" badges={<span>This device</span>} detail="203.0.113.7 · last active now" />
        <Row primary="iPhone" secondary="Safari" detail="198.51.100.2 · last active 2 hours ago" action={<button type="button">Sign out</button>} />
      </RowList>,
    );
  }

  it('is a list named by its label', () => {
    sessions();
    const list = screen.getByRole('list', { name: 'Your sessions' });
    expect(list.querySelectorAll('li')).toHaveLength(2);
  });

  it('renders no action slot on a row that is given none', () => {
    sessions();
    const [own, other] = screen.getAllByRole('listitem');
    // The own session offers no sign out: nothing follows its labels.
    expect(own.children).toHaveLength(1);
    expect(own.querySelector('button')).toBeNull();
    expect(other.children).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Sign out' })).toHaveLength(1);
  });

  it('draws a passkey with its name, reach and actions', () => {
    render(
      <RowList label="Your passkeys">
        <Row
          primary="Work laptop"
          detail="Synced · added today"
          action={<button type="button" aria-label="Remove Work laptop">x</button>}
        />
      </RowList>,
    );
    expect(screen.getByText('Work laptop')).toBeTruthy();
    expect(screen.getByText('Synced · added today')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove Work laptop' })).toBeTruthy();
  });

  it('lets an edit in place replace the labels and the action', () => {
    render(
      <RowList label="Your passkeys">
        <Row primary="Work laptop" action={<button type="button">Rename</button>}>
          <form aria-label="Rename passkey" />
        </Row>
      </RowList>,
    );
    expect(screen.queryByText('Work laptop')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Rename' })).toBeNull();
  });

  it('puts a leading kind before the labels and a trailing status after them, on the first line', () => {
    render(
      <RowList label="Sites">
        <Row
          leading={<span>kind</span>}
          primary="lab.wavingeye.com"
          trailing={<span>Running</span>}
          actionAlign="end"
          action={<button type="button">Pause</button>}
        />
      </RowList>,
    );
    const row = screen.getByRole('listitem');
    const parts = [...row.children].map((child) => child.textContent);
    expect(parts).toEqual(['kind', 'lab.wavingeye.com', 'Running', 'Pause']);
    // The action line, when it is a line of its own, is right aligned.
    expect(row.lastElementChild?.className).toContain('justify-end');
  });

  it('keeps the action line at the start by default, as existing rows have it', () => {
    render(
      <RowList label="Your sessions">
        <Row primary="iPhone" action={<button type="button">Sign out</button>} />
      </RowList>,
    );
    expect(screen.getByRole('listitem').lastElementChild?.className).not.toContain('justify-end');
  });
});
