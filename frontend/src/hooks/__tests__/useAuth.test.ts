import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAuth } from '../useAuth';
import { supabase } from '../../config/supabase';

// Mock Supabase
vi.mock('../../config/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn()
    }
  }
}));

const mockSupabase = supabase as any;

describe('useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with loading state', () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    });
    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBe(null);
  });

  it('should set user when session exists', async () => {
    const mockUser = {
      id: '123',
      email: 'test@example.com',
      user_metadata: {
        first_name: 'Test',
        last_name: 'User'
      }
    };

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: mockUser } }
    });
    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.user).toEqual(mockUser);
    });
  });

  it('should call signOut when signOut is invoked', async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    });
    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    });
    mockSupabase.auth.signOut.mockResolvedValue({});

    const { result } = renderHook(() => useAuth());

    await result.current.signOut();

    expect(mockSupabase.auth.signOut).toHaveBeenCalledOnce();
  });
});