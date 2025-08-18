import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createCheckoutSession, getUserSubscription } from '../stripe';
import { supabase } from '../../config/supabase';

// Mock Supabase
vi.mock('../../config/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn()
    },
    functions: {
      invoke: vi.fn()
    },
    from: vi.fn()
  }
}));

const mockSupabase = supabase as any;

describe('Stripe Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createCheckoutSession', () => {
    it('should create checkout session successfully', async () => {
      const mockSession = {
        access_token: 'mock-token'
      };
      const mockResponse = {
        sessionId: 'cs_123',
        url: 'https://checkout.stripe.com/pay/cs_123'
      };

      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession }
      });
      mockSupabase.functions.invoke.mockResolvedValue({
        data: mockResponse,
        error: null
      });

      const params = {
        priceId: 'price_123',
        mode: 'subscription' as const,
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel'
      };

      const result = await createCheckoutSession(params);

      expect(result).toEqual(mockResponse);
      expect(mockSupabase.functions.invoke).toHaveBeenCalledWith('stripe-checkout', {
        body: {
          price_id: params.priceId,
          mode: params.mode,
          success_url: params.successUrl,
          cancel_url: params.cancelUrl
        },
        headers: {
          Authorization: `Bearer ${mockSession.access_token}`
        }
      });
    });

    it('should throw error when user is not authenticated', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null }
      });

      const params = {
        priceId: 'price_123',
        mode: 'subscription' as const,
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel'
      };

      await expect(createCheckoutSession(params)).rejects.toThrow('User not authenticated');
    });
  });

  describe('getUserSubscription', () => {
    it('should fetch user subscription successfully', async () => {
      const mockSubscription = {
        id: 'sub_123',
        status: 'active',
        price_id: 'price_123'
      };

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({
            data: mockSubscription,
            error: null
          })
        })
      });

      const result = await getUserSubscription();

      expect(result).toEqual(mockSubscription);
      expect(mockSupabase.from).toHaveBeenCalledWith('stripe_user_subscriptions');
    });

    it('should throw error when fetch fails', async () => {
      const mockError = new Error('Database error');

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue({
            data: null,
            error: mockError
          })
        })
      });

      await expect(getUserSubscription()).rejects.toThrow('Database error');
    });
  });
});