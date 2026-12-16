import { fireEvent, render, screen } from '@testing-library/react';
import { Button, IconButton } from './Button';

/** Spec 0001, "Changed in v0.7.2": the running state of a button. */
describe('a running button', () => {
  it('stays focusable, says it is busy and takes no click', () => {
    const press = vi.fn();
    render(
      <Button busy onClick={press}>
        <svg className="h-4 w-4" data-glyph />
        Pause
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Pause' }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBe('true');
    button.focus();
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(press).not.toHaveBeenCalled();
    // The spinner took the glyph's place and its size; the label stays.
    expect(button.querySelector('[data-glyph]')).toBeNull();
    expect(button.querySelector('svg.spin')?.getAttribute('class')).toContain('h-4 w-4');
  });

  it('does not submit its form', () => {
    const submit = vi.fn((event: Event) => event.preventDefault());
    render(
      <form onSubmit={(e) => submit(e.nativeEvent)}>
        <Button type="submit" busy>
          Save
        </Button>
      </form>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(submit).not.toHaveBeenCalled();
  });

  it('acts again once it is done', () => {
    const press = vi.fn();
    const { rerender } = render(<Button busy onClick={press}>Save</Button>);
    rerender(<Button onClick={press}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(button);
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('as an icon button, shows the spinner in place of the glyph and keeps its name', () => {
    const press = vi.fn();
    render(
      <IconButton label="Pause example.com" busy onClick={press}>
        <svg className="h-[18px] w-[18px]" data-glyph />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Pause example.com' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.querySelector('[data-glyph]')).toBeNull();
    expect(button.querySelector('svg.spin')?.getAttribute('class')).toContain('h-[18px] w-[18px]');
    fireEvent.click(button);
    expect(press).not.toHaveBeenCalled();
  });
});
