# Installation Guide

This guide will help you set up the Social Media Management Dashboard on your local development environment.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 20 or higher)
- **npm** (version 9 or higher)
- **PostgreSQL** (version 15 or higher)
- **Redis** (version 7 or higher)
- **Git**

## Quick Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/social-media-dashboard.git
cd social-media-dashboard
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend/api && npm install
```

### 3. Database Setup

```bash
# Create PostgreSQL database
createdb social_media_dashboard

# Run database migrations
cd backend/api
npm run migrate
```

### 4. Environment Configuration

Create environment files for both frontend and backend:

**Backend (.env)**
```bash
cp backend/api/.env.example backend/api/.env
```

Edit `backend/api/.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/social_media_dashboard
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-api-key
REDIS_URL=redis://localhost:6379
```

**Frontend (.env)**
```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env` with your configuration:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:frontend  # Frontend on http://localhost:5173
npm run dev:backend   # Backend on http://localhost:5000
```

## Docker Setup (Alternative)

If you prefer using Docker:

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d
```

This will start:
- Frontend on http://localhost:3000
- Backend API on http://localhost:5000
- PostgreSQL on localhost:5432
- Redis on localhost:6379

## Verification

Once everything is running, verify the installation:

1. **Frontend**: Visit http://localhost:5173 (or 3000 with Docker)
2. **Backend API**: Visit http://localhost:5000/health
3. **API Documentation**: Visit http://localhost:5000/api-docs

## Next Steps

- [Configuration Guide](configuration.md) - Configure external services
- [Development Setup](development.md) - Set up your development environment
- [Architecture Overview](../architecture/overview.md) - Understand the system architecture

## Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Check if PostgreSQL is running
pg_isready -h localhost -p 5432

# Verify database exists
psql -h localhost -U postgres -l
```

**Port Already in Use**
```bash
# Find process using port 5000
lsof -ti:5000

# Kill the process
kill -9 $(lsof -ti:5000)
```

**Node Version Issues**
```bash
# Check Node.js version
node --version

# Use nvm to install correct version
nvm install 20
nvm use 20
```

For more help, please check our [FAQ](../faq.md) or [open an issue](https://github.com/your-org/social-media-dashboard/issues).