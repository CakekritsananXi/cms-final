import type { Meta, StoryObj } from '@storybook/react';
import { BrowserRouter } from 'react-router-dom';
import Navigation from './Navigation';
import { useAuth } from '../hooks/useAuth';

// Mock the useAuth hook for Storybook
const mockUseAuth = {
  user: {
    id: '1',
    email: 'sarah@example.com',
    firstName: 'Sarah',
    lastName: 'Johnson'
  },
  loading: false,
  signOut: () => console.log('Sign out clicked')
};

const meta: Meta<typeof Navigation> = {
  title: 'Components/Navigation',
  component: Navigation,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Main navigation component with responsive design and user authentication state.'
      }
    }
  },
  decorators: [
    (Story) => (
      <BrowserRouter>
        <div style={{ minHeight: '100vh', backgroundColor: '#faf9f7' }}>
          <Story />
        </div>
      </BrowserRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    mockData: [
      {
        url: '/hooks/useAuth',
        method: 'GET',
        status: 200,
        response: mockUseAuth,
      },
    ],
  },
};

export const WithoutUser: Story = {
  parameters: {
    mockData: [
      {
        url: '/hooks/useAuth',
        method: 'GET',
        status: 200,
        response: {
          user: null,
          loading: false,
          signOut: () => console.log('Sign out clicked')
        },
      },
    ],
  },
};

export const Loading: Story = {
  parameters: {
    mockData: [
      {
        url: '/hooks/useAuth',
        method: 'GET',
        status: 200,
        response: {
          user: null,
          loading: true,
          signOut: () => console.log('Sign out clicked')
        },
      },
    ],
  },
};