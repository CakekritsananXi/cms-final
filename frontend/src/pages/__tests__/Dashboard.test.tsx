import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Dashboard from '../Dashboard';

// Mock child components
vi.mock('../components/dashboard/QuickActions', () => ({
  default: () => <div data-testid="quick-actions">Quick Actions</div>
}));

vi.mock('../components/dashboard/RecentActivity', () => ({
  default: () => <div data-testid="recent-activity">Recent Activity</div>
}));

vi.mock('../components/dashboard/ContentPillars', () => ({
  default: () => <div data-testid="content-pillars">Content Pillars</div>
}));

vi.mock('../components/dashboard/UpcomingDeadlines', () => ({
  default: () => <div data-testid="upcoming-deadlines">Upcoming Deadlines</div>
}));

const DashboardWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('Dashboard Page', () => {
  it('renders dashboard with all main components', () => {
    render(
      <DashboardWrapper>
        <Dashboard />
      </DashboardWrapper>
    );

    expect(screen.getByText('Good morning, Sarah')).toBeInTheDocument();
    expect(screen.getByText("Let's make today's content planning productive and strategic.")).toBeInTheDocument();
    
    // Check stats overview
    expect(screen.getByText('23')).toBeInTheDocument();
    expect(screen.getByText('Content Planned')).toBeInTheDocument();
    expect(screen.getByText('47')).toBeInTheDocument();
    expect(screen.getByText('Ideas Captured')).toBeInTheDocument();
    
    // Check main components are rendered
    expect(screen.getByTestId('quick-actions')).toBeInTheDocument();
    expect(screen.getByTestId('recent-activity')).toBeInTheDocument();
    expect(screen.getByTestId('content-pillars')).toBeInTheDocument();
    expect(screen.getByTestId('upcoming-deadlines')).toBeInTheDocument();
  });

  it('displays correct statistics', () => {
    render(
      <DashboardWrapper>
        <Dashboard />
      </DashboardWrapper>
    );

    expect(screen.getByText('89%')).toBeInTheDocument();
    expect(screen.getByText('Goal Progress')).toBeInTheDocument();
    expect(screen.getByText('+12%')).toBeInTheDocument();
    expect(screen.getByText('Engagement')).toBeInTheDocument();
  });
});