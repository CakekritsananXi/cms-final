# Unit Testing Guide

This guide covers unit testing practices and patterns for the Social Media Management Dashboard.

## Testing Philosophy

We follow the testing pyramid approach:
- **Unit Tests (70%)**: Fast, isolated component and function tests
- **Integration Tests (20%)**: API and service integration tests  
- **E2E Tests (10%)**: Full user workflow tests

## Frontend Unit Testing

### Setup

We use **Vitest** with **React Testing Library** for frontend testing:

```bash
cd frontend
npm run test          # Run tests once
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run with coverage report
```

### Testing Components

#### Basic Component Test

```typescript
// src/components/__tests__/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Button from '../Button';

describe('Button Component', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick handler when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('applies correct CSS classes', () => {
    render(<Button variant="primary">Primary Button</Button>);
    const button = screen.getByText('Primary Button');
    expect(button).toHaveClass('bg-sage');
  });
});
```

#### Testing Components with Context

```typescript
// src/components/__tests__/Navigation.test.tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import Navigation from '../Navigation';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {ui}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Navigation Component', () => {
  it('shows navigation items when user is authenticated', () => {
    renderWithProviders(<Navigation />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});
```

### Testing Custom Hooks

```typescript
// src/hooks/__tests__/useApi.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useApi } from '../useApi';

// Mock fetch
global.fetch = vi.fn();

describe('useApi Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch data successfully', async () => {
    const mockData = { id: 1, title: 'Test Content' };
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useApi('/content'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.data).toEqual(mockData);
      expect(result.current.error).toBe(null);
    });
  });

  it('should handle errors correctly', async () => {
    (fetch as any).mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useApi('/content'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeInstanceOf(Error);
      expect(result.current.data).toBe(null);
    });
  });
});
```

### Testing Utilities and Services

```typescript
// src/utils/__tests__/dateUtils.test.ts
import { describe, it, expect } from 'vitest';
import { formatDate, isValidDate } from '../dateUtils';

describe('Date Utilities', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-01-15T10:30:00Z');
    expect(formatDate(date, 'YYYY-MM-DD')).toBe('2024-01-15');
  });

  it('should validate dates correctly', () => {
    expect(isValidDate(new Date())).toBe(true);
    expect(isValidDate('invalid')).toBe(false);
  });
});
```

## Backend Unit Testing

### Setup

We use **Jest** with **Supertest** for backend testing:

```bash
cd backend/api
npm run test          # Run tests once
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run with coverage report
```

### Testing API Routes

```javascript
// routes/__tests__/content.test.js
const request = require('supertest');
const express = require('express');
const contentRoutes = require('../content');

const app = express();
app.use(express.json());
app.use('/content', contentRoutes);

describe('Content Routes', () => {
  it('should create content successfully', async () => {
    const contentData = {
      title: 'Test Content',
      content: 'Test content body',
      platform: 'linkedin'
    };

    const response = await request(app)
      .post('/content')
      .send(contentData)
      .expect(201);

    expect(response.body).toHaveProperty('data');
    expect(response.body.data.title).toBe(contentData.title);
  });
});
```

### Testing Services

```javascript
// services/__tests__/aiService.test.js
const AIService = require('../aiService');

describe('AI Service', () => {
  let aiService;

  beforeEach(() => {
    aiService = new AIService();
  });

  it('should generate content successfully', async () => {
    const prompt = 'Write about AI in marketing';
    const options = { platform: 'linkedin', tone: 'professional' };

    const result = await aiService.generateContent(prompt, options);

    expect(result).toHaveProperty('success', true);
    expect(result).toHaveProperty('content');
    expect(result.content).toContain('AI');
  });

  it('should handle generation errors gracefully', async () => {
    // Mock API failure
    const originalApiKey = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const result = await aiService.generateContent('test prompt');

    expect(result).toHaveProperty('success', false);
    expect(result).toHaveProperty('fallback');

    // Restore API key
    process.env.OPENAI_API_KEY = originalApiKey;
  });
});
```

### Testing Middleware

```javascript
// middleware/__tests__/auth.test.js
const { authenticateToken } = require('../auth');
const jwt = require('jsonwebtoken');

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  it('should authenticate valid token', () => {
    const token = jwt.sign({ userId: 1 }, 'test-secret');
    req.headers.authorization = `Bearer ${token}`;

    authenticateToken(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toBeDefined();
  });

  it('should reject invalid token', () => {
    req.headers.authorization = 'Bearer invalid-token';

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
```

## Test Organization

### File Structure

```
src/
├── components/
│   ├── __tests__/
│   │   ├── Navigation.test.tsx
│   │   └── Button.test.tsx
│   └── Navigation.tsx
├── hooks/
│   ├── __tests__/
│   │   └── useApi.test.ts
│   └── useApi.ts
├── services/
│   ├── __tests__/
│   │   └── authService.test.ts
│   └── authService.ts
└── utils/
    ├── __tests__/
    │   └── dateUtils.test.ts
    └── dateUtils.ts
```

### Naming Conventions

- Test files: `ComponentName.test.tsx` or `functionName.test.ts`
- Test directories: `__tests__` folders alongside source code
- Test descriptions: Use descriptive `describe` and `it` blocks

## Mocking Strategies

### API Mocking

```typescript
// Mock API client
vi.mock('../config/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}));
```

### External Service Mocking

```typescript
// Mock Supabase
vi.mock('../config/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn()
    }
  }
}));
```

### Environment Mocking

```typescript
// Mock environment variables
vi.mock('../config/environment', () => ({
  default: {
    apiUrl: 'http://localhost:5000/api',
    isDevelopment: true
  }
}));
```

## Coverage Requirements

### Coverage Thresholds

- **Statements**: 80%
- **Branches**: 80%
- **Functions**: 80%
- **Lines**: 80%

### Coverage Reports

```bash
# Generate coverage report
npm run test:coverage

# View HTML report
open coverage/index.html
```

## Best Practices

### Test Writing Guidelines

1. **Arrange, Act, Assert**: Clear test structure
2. **Single Responsibility**: One assertion per test
3. **Descriptive Names**: Clear test descriptions
4. **Independent Tests**: No test dependencies
5. **Mock External Dependencies**: Isolate units under test

### Performance Testing

```typescript
// Performance test example
it('should render large lists efficiently', async () => {
  const startTime = performance.now();
  
  render(<LargeList items={generateItems(1000)} />);
  
  const endTime = performance.now();
  expect(endTime - startTime).toBeLessThan(100); // 100ms threshold
});
```

### Accessibility Testing

```typescript
// Accessibility test example
it('should be accessible', async () => {
  const { container } = render(<Navigation />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

## Continuous Integration

Tests run automatically on:
- **Pull Requests**: All tests must pass
- **Main Branch**: Full test suite with coverage
- **Nightly**: Extended test suite with performance tests

## Troubleshooting

### Common Issues

**Tests timing out**
```typescript
// Increase timeout for slow tests
it('should handle slow operation', async () => {
  // Test implementation
}, 10000); // 10 second timeout
```

**Memory leaks in tests**
```typescript
// Clean up after tests
afterEach(() => {
  vi.clearAllMocks();
  cleanup();
});
```

**Flaky tests**
```typescript
// Use waitFor for async operations
await waitFor(() => {
  expect(screen.getByText('Loading...')).not.toBeInTheDocument();
});
```

For more testing examples, see our [test examples repository](https://github.com/your-org/social-media-dashboard/tree/main/examples/testing).