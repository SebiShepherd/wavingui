import { fireEvent, render, screen } from '@testing-library/react';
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
