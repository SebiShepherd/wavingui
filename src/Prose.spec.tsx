import { act, fireEvent, render, screen } from '@testing-library/react';
import { Prose } from './Prose';

const html = '<h2>Prüfen</h2><p>Text</p><pre><code>restic snapshots\n</code></pre><table><tr><th>A</th></tr></table>';

/** Spec 0005: rendered text, a named focusable code block with a copy button, the copy announced. */
describe('Prose', () => {
  it('renders the HTML and gives each code block a focusable frame and a named copy button', () => {
    render(<Prose html={html} />);
    expect(screen.getByRole('heading', { name: 'Prüfen' })).toBeTruthy();
    expect(screen.getByRole('table')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Copy code' });
    expect(button.closest('.prose-code')?.querySelector('pre')?.getAttribute('tabindex')).toBe('0');
  });

  it('copies the block without its last newline and announces it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 0;
    });
    render(<Prose html={html} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    });
    expect(writeText).toHaveBeenCalledWith('restic snapshots');
    expect(screen.getByRole('status').textContent).toBe('Copied');
  });
});
