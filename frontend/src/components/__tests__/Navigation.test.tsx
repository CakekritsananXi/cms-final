import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Navigation from '../Navigation';
import { useAuth } from '../../hooks/useAuth';

// Mock the useAuth hook
vi.mock('../../hooks/useAuth', () => ({
  useAuth: vi.fn()
}));

const mockUseAuth = useAuth as vi.MockedFunction<typeof useAuth>;

const NavigationWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('Navigation Component', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User'
      },
      loading: false,
      signOut: vi.fn()
    });
  });

  it('renders navigation items correctly', () => {
    render(
      <NavigationWrapper>
        <Navigation />
      </NavigationWrapper>
    );

    expect(screen.getByText('ContentFlow')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Calendar')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });

  it('shows mobile menu when hamburger is clicked', () => {
    render(
      <NavigationWrapper>
        <Navigation />
      </NavigationWrapper>
    );

    const mobileMenuButton = screen.getByLabelText('Toggle navigation menu');
    fireEvent.click(mobileMenuButton);

    // Check if mobile menu items are visible
    const mobileNavItems = screen.getAllByText('Dashboard');
    expect(mobileNavItems.length).toBeGreaterThan(1); // Desktop + Mobile
  });

  it('calls signOut when sign out button is clicked', () => {
    const mockSignOut = vi.fn();
    mockUseAuth.mockReturnValue({
      user: {
        id: '1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User'
      },
      loading: false,
      signOut: mockSignOut
    });

    render(
      <NavigationWrapper>
        <Navigation />
      </NavigationWrapper>
    );

    const signOutButton = screen.getByText('Sign Out');
    fireEvent.click(signOutButton);

    expect(mockSignOut).toHaveBeenCalledOnce();
  });

  it('does not render navigation when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      loading: false,
      signOut: vi.fn()
    });

    const { container } = render(
      <NavigationWrapper>
        <Navigation />
      </NavigationWrapper>
    );

    expect(container.firstChild).toBeNull();
  });
});