import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthShell, AUTH_CARD } from './AuthShell';

const MARK = { viewBox: '0 0 10 10', d: 'M0 0h10v10H0z' };

describe('AuthShell', () => {
  it('sets the product name and foot line it is given around the card', () => {
    render(
      <AuthShell mark={MARK} wordmark="WAVING PANEL" foot="The line at the foot.">
        <form className={AUTH_CARD} aria-label="Sign in" />
      </AuthShell>,
    );
    expect(screen.getByText('WAVING PANEL')).toBeTruthy();
    expect(screen.getByText('The line at the foot.')).toBeTruthy();
    expect(screen.getByRole('form', { name: 'Sign in' })).toBeTruthy();
  });
});
