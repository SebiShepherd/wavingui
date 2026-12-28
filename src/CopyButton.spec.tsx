import { act, fireEvent, render, screen } from '@testing-library/react';
import { CopyButton, CopyField } from './CopyButton';
import { LabelsProvider } from './labels';
import { Prose } from './Prose';

const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })));

/** Spec 0010: one value to the clipboard, the result seen for two seconds and said each time. */
describe('CopyButton', () => {
  const writeText = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => (cb(0), 0));
  });
  afterEach(() => vi.useRealTimers());

  it('copies the value, says so for two seconds, then offers itself again', async () => {
    render(<CopyButton value="203.0.113.10" label="Copy the value" />);
    await press('Copy the value');
    expect(writeText).toHaveBeenCalledWith('203.0.113.10');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Copied');
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByRole('button', { name: 'Copy the value' })).toBeTruthy();
  });

  it('counts the two seconds from the last press', async () => {
    render(<CopyButton value="a" label="Copy" />);
    await press('Copy');
    act(() => void vi.advanceTimersByTime(1500));
    await press('Copied');
    act(() => void vi.advanceTimersByTime(1500));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
  });

  it('says when the browser refuses, and when it has no clipboard at all', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    render(
      <LabelsProvider labels={{ notCopied: 'Not copied' }}>
        <CopyButton value="a" label="Copy" />
      </LabelsProvider>,
    );
    await press('Copy');
    expect(screen.getByRole('status').textContent).toBe('Not copied');
    act(() => void vi.advanceTimersByTime(2000));
    Object.assign(navigator, { clipboard: undefined });
    await press('Copy');
    expect(screen.getByRole('button', { name: 'Not copied' })).toBeTruthy();
  });

  it('as a field: the whole of it is the button, the value its description', async () => {
    const long = 'k'.repeat(420);
    render(<CopyField name="Value" value={long} label="Copy the value" />);
    const button = screen.getByRole('button', { name: 'Copy the value' });
    expect(document.getElementById(button.getAttribute('aria-describedby')!)!.textContent).toBe(long);
    await press('Copy the value');
    expect(writeText).toHaveBeenCalledWith(long);
  });

  it('new text in Prose brings its own buttons', async () => {
    const { rerender } = render(<Prose html="<pre>one\n</pre><pre>two</pre>" />);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    rerender(<Prose html="<pre>three</pre>" />);
    await press('Copy code');
    expect(writeText).toHaveBeenCalledWith('three');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
