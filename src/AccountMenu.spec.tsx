import { fireEvent, render, screen } from '@testing-library/react';
import { AccountMenu } from './AccountMenu';
import { LabelsProvider } from './labels';

/**
 * The menu is Hikaru's, made data-agnostic: identity on the trigger, the
 * product's items, sign-out last and labelled. The organisation switch must
 * stay expressible through the items, or Hikaru loses it by switching over.
 */
describe('AccountMenu', () => {
  const ada = { name: 'Ada Lovelace', email: 'ada@example.com' };
  /** Every item, plain or radio, in the order the menu holds them. */
  const items = () => [...screen.getByRole('menu').querySelectorAll<HTMLElement>('[role^="menuitem"]')];

  function setup(props: Partial<Parameters<typeof AccountMenu>[0]> = {}) {
    const onSignOut = vi.fn();
    const onProfile = vi.fn();
    const onSwitch = vi.fn();
    render(
      <AccountMenu
        person={ada}
        context="Acme"
        groups={[
          {
            label: 'Organizations',
            items: [
              { label: 'Acme', icon: null, checked: true, onSelect: () => onSwitch('acme') },
              { label: 'Globex', icon: null, checked: false, onSelect: () => onSwitch('globex') },
            ],
          },
          { items: [{ label: 'Profile', icon: null, onSelect: onProfile }] },
        ]}
        onSignOut={onSignOut}
        {...props}
      />,
    );
    return { onSignOut, onProfile, onSwitch };
  }

  it('names the trigger by the account and shows who and where', () => {
    setup();
    const trigger = screen.getByRole('button', { name: 'Account: ada@example.com' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toContain('Ada Lovelace');
    expect(trigger.textContent).toContain('Acme');
  });

  it('offers the items and then sign-out, last and labelled', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /Account/ }));
    expect(screen.getByRole('menu', { name: 'Account' })).toBeTruthy();
    expect(items().map((item) => item.textContent)).toEqual(['Acme', 'Globex', 'Profile', 'Sign out']);
  });

  it('carries the organisation switch with the current one checked', () => {
    const { onSwitch } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Account/ }));
    expect(screen.getByRole('menuitemradio', { name: 'Acme' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Globex' }));
    expect(onSwitch).toHaveBeenCalledWith('globex');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('signs out through the product and closes', () => {
    const { onSignOut } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Account/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes on Escape and gives focus back to the trigger', () => {
    setup();
    const trigger = screen.getByRole('button', { name: /Account/ });
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('moves between items with the arrow keys', () => {
    setup({ defaultOpen: true });
    const all = items();
    all[0]?.focus();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowUp' });
    expect(document.activeElement).toBe(all[3]);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Home' });
    expect(document.activeElement).toBe(all[0]);
  });

  it('names the account inside the collapsed menu, where the trigger is only a face', () => {
    setup({ collapsed: true, defaultOpen: true });
    expect(screen.getByRole('button', { name: /Account/ }).textContent).not.toContain('Ada Lovelace');
    expect(screen.getByRole('menu').textContent).toContain('ada@example.com');
  });

  it('takes its own words from the labels', () => {
    render(
      <LabelsProvider labels={{ signOut: 'Abmelden', account: 'Konto', accountOf: (e) => `Konto: ${e}` }}>
        <AccountMenu person={ada} groups={[]} onSignOut={() => undefined} defaultOpen />
      </LabelsProvider>,
    );
    expect(screen.getByRole('button', { name: 'Konto: ada@example.com' })).toBeTruthy();
    expect(screen.getByRole('menu', { name: 'Konto' })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: 'Abmelden' })).toBeTruthy();
  });
  it('shows a glyph instead of initials, and the context when there is no address', () => {
    render(
      <AccountMenu person={{ name: 'Operator' }} glyph={<svg data-testid="glyph" />} context="signed in with Laptop" groups={[]} onSignOut={() => undefined} collapsed defaultOpen />,
    );
    expect(screen.getByTestId('glyph')).toBeTruthy();
    expect(screen.queryByText('O')).toBeNull();
    expect(screen.getByRole('menu').textContent).toContain('signed in with Laptop');
    expect(screen.getAllByRole('menuitem')).toHaveLength(1);
  });
});
