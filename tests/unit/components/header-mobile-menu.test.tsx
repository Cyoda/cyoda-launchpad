import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Header from '@/components/Header';

// A page that keeps its <Header /> mounted across navigations that resolve to
// the same page component — the same way the aliased use-case routes, a
// same-page hash link, or a link to the current page behave in the real app.
const Page = () => {
  const location = useLocation();
  return (
    <>
      <Header />
      <p data-testid="location">{`${location.pathname}${location.hash}`}</p>
    </>
  );
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<Page />} />
        <Route path="/comparison" element={<Page />} />
        <Route path="/use-cases/agentic-ai" element={<Page />} />
        <Route path="/use-cases/governed-agentic-workflows" element={<Page />} />
      </Routes>
    </MemoryRouter>,
  );

const toggle = () => fireEvent.click(screen.getByRole('button', { name: /toggle menu/i }));

// "For Developers" is only rendered by the mobile menu while the desktop
// Solutions dropdown is closed, so its presence tracks the mobile menu state.
const isMenuOpen = () => screen.queryByRole('link', { name: 'For Developers' }) !== null;

describe('Header mobile menu', () => {
  it('opens and closes with the toggle button', () => {
    renderAt('/');
    expect(isMenuOpen()).toBe(false);
    toggle();
    expect(isMenuOpen()).toBe(true);
    toggle();
    expect(isMenuOpen()).toBe(false);
  });

  it('closes after following a same-page hash link', () => {
    renderAt('/');
    toggle();
    fireEvent.click(screen.getByRole('link', { name: 'Architecture' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/#how-it-works');
    expect(isMenuOpen()).toBe(false);
  });

  it('closes after tapping the link for the page already shown', () => {
    renderAt('/comparison');
    toggle();
    fireEvent.click(screen.getByRole('link', { name: 'Compare vs. alternatives' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/comparison');
    expect(isMenuOpen()).toBe(false);
  });

  it('closes when navigating between routes that render the same page', () => {
    renderAt('/use-cases/agentic-ai');
    toggle();
    fireEvent.click(screen.getByRole('link', { name: 'Governed Agentic Workflows' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/use-cases/governed-agentic-workflows');
    expect(isMenuOpen()).toBe(false);
  });

  it('can be reopened after a navigation closed it', () => {
    renderAt('/');
    toggle();
    fireEvent.click(screen.getByRole('link', { name: 'Architecture' }));
    expect(isMenuOpen()).toBe(false);
    toggle();
    expect(isMenuOpen()).toBe(true);
  });
});
