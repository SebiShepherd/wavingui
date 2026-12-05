import { fireEvent, render, screen } from '@testing-library/react';
import { LinkProvider } from './link';
import { Tile } from './Tile';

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
});
