# Development Guide

This guide covers the development workflow, coding standards, and best practices for contributing to the Social Media Management Dashboard.

## Development Workflow

### 1. Setting Up Your Environment

```bash
# Fork and clone the repository
git clone https://github.com/your-username/social-media-dashboard.git
cd social-media-dashboard

# Install dependencies
npm install

# Set up environment variables
cp backend/api/.env.example backend/api/.env
cp frontend/.env.example frontend/.env

# Start development servers
npm run dev
```

### 2. Branch Strategy

We use **Git Flow** with the following branches:

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Critical production fixes

```bash
# Create a feature branch
git checkout develop
git pull origin develop
git checkout -b feature/new-analytics-widget

# Work on your feature
git add .
git commit -m "feat: add new analytics widget"

# Push and create PR
git push origin feature/new-analytics-widget
```

### 3. Commit Message Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(auth): add OAuth 2.0 authentication
fix(calendar): resolve date picker timezone issue
docs(api): update authentication endpoint documentation
test(components): add unit tests for Navigation component
```

## Code Standards

### TypeScript Guidelines

**Use strict typing:**
```typescript
// ✅ Good
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

const getUser = (id: string): Promise<User> => {
  return apiClient.get(`/users/${id}`);
};

// ❌ Avoid
const getUser = (id: any): any => {
  return apiClient.get(`/users/${id}`);
};
```

**Prefer interfaces over types for object shapes:**
```typescript
// ✅ Good
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
}

// ❌ Avoid (for object shapes)
type ButtonProps = {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
};
```

### React Component Guidelines

**Use functional components with hooks:**
```typescript
// ✅ Good
const UserProfile: React.FC<UserProfileProps> = ({ userId }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser(userId).then(setUser).finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <LoadingSpinner />;
  if (!user) return <ErrorMessage />;

  return <div>{user.firstName} {user.lastName}</div>;
};
```

**Custom hooks for reusable logic:**
```typescript
// ✅ Good
const useUser = (userId: string) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchUser(userId)
      .then(setUser)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [userId]);

  return { user, loading, error };
};
```

### File Organization

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI components (Button, Input, etc.)
│   ├── forms/           # Form components
│   ├── layout/          # Layout components
│   └── __tests__/       # Component tests
├── pages/               # Page components
├── hooks/               # Custom React hooks
├── services/            # API and external service integrations
├── utils/               # Utility functions
├── types/               # TypeScript type definitions
├── contexts/            # React contexts
└── config/              # Configuration files
```

### Naming Conventions

**Files and Directories:**
- Components: `PascalCase.tsx`
- Hooks: `camelCase.ts`
- Utilities: `camelCase.ts`
- Types: `camelCase.types.ts`
- Tests: `ComponentName.test.tsx`

**Variables and Functions:**
- Variables: `camelCase`
- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Components: `PascalCase`

## Testing Standards

### Unit Test Requirements

Every component and utility function should have unit tests:

```typescript
// Component test
describe('UserCard Component', () => {
  it('should render user information correctly', () => {
    const user = { id: '1', firstName: 'John', lastName: 'Doe' };
    render(<UserCard user={user} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should handle loading state', () => {
    render(<UserCard user={null} loading={true} />);
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });
});
```

### Integration Test Requirements

API endpoints should have integration tests:

```javascript
// API integration test
describe('Content API Integration', () => {
  it('should create and retrieve content', async () => {
    const contentData = { title: 'Test', content: 'Body' };
    
    const createResponse = await request(app)
      .post('/api/content')
      .send(contentData)
      .expect(201);

    const contentId = createResponse.body.data.id;
    
    const getResponse = await request(app)
      .get(`/api/content/${contentId}`)
      .expect(200);

    expect(getResponse.body.title).toBe(contentData.title);
  });
});
```

## Performance Guidelines

### Frontend Performance

**Code Splitting:**
```typescript
// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));

// Lazy load heavy components
const ChartComponent = lazy(() => import('./components/ChartComponent'));
```

**Memoization:**
```typescript
// Memoize expensive calculations
const expensiveValue = useMemo(() => {
  return heavyCalculation(data);
}, [data]);

// Memoize components
const MemoizedComponent = React.memo(({ data }) => {
  return <div>{data.title}</div>;
});
```

### Backend Performance

**Database Optimization:**
```javascript
// Use connection pooling
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Use prepared statements
const query = 'SELECT * FROM users WHERE id = $1';
const result = await pool.query(query, [userId]);
```

**Caching Strategy:**
```javascript
// Cache frequently accessed data
const getCachedUser = async (userId) => {
  const cached = await redis.get(`user:${userId}`);
  if (cached) return JSON.parse(cached);
  
  const user = await db.getUser(userId);
  await redis.setex(`user:${userId}`, 3600, JSON.stringify(user));
  return user;
};
```

## Security Guidelines

### Input Validation

```javascript
// Use Joi for validation
const contentSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  content: Joi.string().min(1).required(),
  platform: Joi.string().valid('linkedin', 'twitter', 'facebook').required()
});

const { error, value } = contentSchema.validate(req.body);
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}
```

### Authentication

```javascript
// Secure JWT implementation
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '24h',
    issuer: 'social-media-dashboard',
    audience: 'dashboard-users'
  });
};
```

## Documentation Standards

### Code Documentation

**JSDoc for functions:**
```javascript
/**
 * Generates AI content based on prompt and options
 * @param {string} prompt - The content prompt
 * @param {Object} options - Generation options
 * @param {string} options.platform - Target platform
 * @param {string} options.tone - Content tone
 * @returns {Promise<Object>} Generated content object
 * @throws {Error} When API key is missing or invalid
 */
async function generateContent(prompt, options) {
  // Implementation
}
```

**Component documentation:**
```typescript
/**
 * UserCard component displays user information in a card format
 * 
 * @example
 * <UserCard 
 *   user={{ id: '1', firstName: 'John', lastName: 'Doe' }}
 *   onEdit={() => console.log('Edit clicked')}
 * />
 */
interface UserCardProps {
  /** User object containing user information */
  user: User;
  /** Callback function when edit button is clicked */
  onEdit?: () => void;
  /** Whether the card is in loading state */
  loading?: boolean;
}
```

### API Documentation

Use Swagger/OpenAPI annotations:

```javascript
/**
 * @swagger
 * /api/content:
 *   post:
 *     summary: Create new content
 *     tags: [Content]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Content'
 *     responses:
 *       201:
 *         description: Content created successfully
 */
router.post('/content', authenticateToken, async (req, res) => {
  // Implementation
});
```

## Development Tools

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "ms-vscode.vscode-json"
  ]
}
```

### Development Scripts

```bash
# Code quality checks
npm run lint              # Run linting
npm run lint:fix          # Fix linting issues
npm run type-check        # TypeScript type checking
npm run test              # Run all tests
npm run test:coverage     # Run tests with coverage

# Documentation
npm run docs:build        # Build all documentation
npm run storybook         # Start Storybook dev server
npm run docs:api          # Generate API documentation
```

## Debugging

### Frontend Debugging

**React DevTools:**
- Install React DevTools browser extension
- Use Profiler for performance analysis
- Inspect component state and props

**Browser DevTools:**
```typescript
// Debug API calls
const debugApiCall = async (url: string, options: RequestInit) => {
  console.group(`API Call: ${options.method} ${url}`);
  console.log('Request:', options);
  
  const response = await fetch(url, options);
  
  console.log('Response:', response.status, response.statusText);
  console.groupEnd();
  
  return response;
};
```

### Backend Debugging

**Logging:**
```javascript
const logger = require('pino')({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true
    }
  }
});

// Use structured logging
logger.info({ userId, action: 'content_created' }, 'User created content');
```

**Database Debugging:**
```javascript
// Log slow queries
const logQuery = (query, params, duration) => {
  if (duration > 1000) {
    logger.warn({ query, params, duration }, 'Slow query detected');
  }
};
```

## Code Review Process

### Before Submitting PR

1. **Run all checks:**
   ```bash
   npm run lint
   npm run type-check
   npm run test
   npm run build
   ```

2. **Update documentation** if needed
3. **Add tests** for new functionality
4. **Update CHANGELOG.md** with your changes

### PR Requirements

- [ ] All tests pass
- [ ] Code coverage maintained (80%+)
- [ ] No linting errors
- [ ] Documentation updated
- [ ] Changelog updated
- [ ] Screenshots for UI changes

### Review Checklist

**Code Quality:**
- [ ] Code follows established patterns
- [ ] No code duplication
- [ ] Proper error handling
- [ ] Security considerations addressed

**Testing:**
- [ ] Unit tests for new functionality
- [ ] Integration tests for API changes
- [ ] E2E tests for user workflows

**Performance:**
- [ ] No performance regressions
- [ ] Efficient database queries
- [ ] Proper caching implemented

**Documentation:**
- [ ] Code is self-documenting
- [ ] Complex logic is commented
- [ ] API changes documented
- [ ] README updated if needed

## Getting Help

- **Slack**: #development channel
- **GitHub Discussions**: For design decisions
- **GitHub Issues**: For bugs and feature requests
- **Weekly Sync**: Thursdays at 2 PM EST

## Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Testing Library Documentation](https://testing-library.com/)