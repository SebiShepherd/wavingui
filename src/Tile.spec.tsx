import { fireEvent, render, screen } from '@testing-library/react';
import { LabelsProvider } from './labels';
import { LinkProvider } from './link';
import { KindTile, Tile } from './Tile';

/** Spec 0006: one link named by the title, the whole tile as its target, nothing else interactive. */
describe('Tile', () => {
  it('is one link named by its title, with the description outside the name', () => {
    render(<Tile href="/wiki/mail" title="Mail" description="Postfächer und Weiterleitungen" meta="Betrieb" icon={<svg />} />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('/wiki/mail');
    expect(links[0]?.textContent).toBe('Mail');
    expect(screen.getByText('Postfächer und Weiterleitungen')).toBeTruthy();
  });

  it('navigates through the product link component', () => {
    const go = vi.fn();
    render(
      <LinkProvider component={({ href, children, className }) => <a href={href} className={className} onClick={(e) => { e.preventDefault(); go(href); }}>{children}</a>}>
        <Tile href="/wiki/dns" title="DNS" />
      </LinkProvider>,
    );
    fireEvent.click(screen.getByRole('link', { name: 'DNS' }));
    expect(go).toHaveBeenCalledWith('/wiki/dns');
  });

  it('draws the destructive entry in danger, and a state in the icon square', () => {
    const { container, rerender } = render(<Tile href="/delete" layout="entry" tone="danger" title="Delete site" icon={<svg />} description="Content and DNS records" />);
    expect(screen.getByRole('link', { name: 'Delete site' }).className).toContain('text-danger');
    expect(container.querySelector('[aria-hidden]')?.className).toContain('bg-danger-wash');
    rerender(<Tile href="/cert" layout="entry" state="warning" title="Certificate" icon={<svg />} description="Expires in 9 days" />);
    expect(screen.getByRole('link', { name: 'Certificate' }).className).toContain('text-fg');
    expect(container.querySelector('[aria-hidden]')?.className).toContain('bg-warning-wash');
    expect(screen.getByText('Expires in 9 days').className).toContain('text-warning');
  });

  it('without href is a card in the same look with no link and nothing to focus (v0.9.3)', () => {
    const { container } = render(<Tile title="Platte und Speicher" state="success" icon={<svg />} lines={['Platte zu 48 % belegt.']} meta="Stand vor 2 Stunden" />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Platte und Speicher').className).toContain('font-semibold');
    const card = container.firstElementChild!;
    expect(card.className).not.toContain('hover:shadow-popover');
    expect(card.className).not.toContain('focus-within:ring');
    expect(container.querySelector('[tabindex], a, button')).toBeNull();
  });

  it('shows two cause lines whole, then counts the rest in the product words, still one link', () => {
    const four = ['PHP image: build failed', 'typebot-db-1: image not pulled', 'kutt-redis: skipped', 'w2a-db: skipped'];
    const { rerender } = render(<Tile href="/updates" title="Updates" state="danger" icon={<svg />} lines={four} meta="Last run: 22:35" />);
    expect(screen.getByText('PHP image: build failed').className).not.toContain('line-clamp');
    expect(screen.queryByText('kutt-redis: skipped')).toBeNull();
    const more = screen.getByText('and 2 more');
    expect(more.parentElement?.className).toContain('text-danger');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText('Last run: 22:35').className).toContain('mt-auto');
    rerender(
      <LabelsProvider labels={{ moreLines: (n) => `und ${n} weitere` }}>
        <Tile href="/updates" title="Updates" state="danger" lines={four.slice(0, 3)} />
      </LabelsProvider>,
    );
    expect(screen.getByText('und 1 weitere')).toBeTruthy();
    rerender(<Tile href="/updates" title="Updates" lines={four.slice(0, 2)} />);
    expect(screen.queryByText(/more/)).toBeNull();
    expect(screen.getByText('typebot-db-1: image not pulled')).toBeTruthy();
  });
});

/** Spec 0007, WavingPanel v2 K1: named, tinted, and not a control. */
describe('KindTile', () => {
  it('is an image named by its kind, not focusable and not a control', () => {
    render(<KindTile label="PHP site">PHP</KindTile>);
    const tile = screen.getByRole('img', { name: 'PHP site' });
    expect(tile.hasAttribute('tabindex')).toBe(false);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
