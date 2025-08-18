# Multi-stage Docker build for Social Media Dashboard

# Frontend build stage
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --only=production
COPY frontend/ ./
RUN npm run build

# Backend build stage
FROM node:20-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/api/package*.json ./
RUN npm ci --only=production
COPY backend/api/ ./

# Production stage
FROM node:20-alpine AS production
WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S dashboard -u 1001

# Copy backend files
COPY --from=backend-builder --chown=dashboard:nodejs /app/backend ./backend
COPY --from=frontend-builder --chown=dashboard:nodejs /app/frontend/dist ./frontend/dist

# Copy root package.json and scripts
COPY --chown=dashboard:nodejs package.json start.js ./

# Install root dependencies
RUN npm ci --only=production && npm cache clean --force

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV FRONTEND_PORT=3000
ENV BACKEND_PORT=5000

# Expose ports
EXPOSE 3000 5000

# Switch to non-root user
USER dashboard

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start application
ENTRYPOINT ["dumb-init", "--"]
CMD ["npm", "start"]