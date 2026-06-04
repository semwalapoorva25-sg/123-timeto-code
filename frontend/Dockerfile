# Stage 1: Build the React app
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json ./
RUN yarn install

# Copy source and build
COPY . .
RUN yarn build

# Stage 2: Serve the built static files
FROM node:20-alpine AS runner

WORKDIR /app

# Install serve globally
RUN yarn global add serve

# Copy built assets from builder stage
COPY --from=builder /app/build ./build

# Use Railway's PORT variable (default to 3000 if not set)
CMD ["sh", "-c", "serve -s build -l ${PORT:-3000}"]
