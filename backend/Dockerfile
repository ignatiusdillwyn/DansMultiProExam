# Stage 1: Development
FROM node:18-alpine AS development

WORKDIR /usr/src/app

# Install dependencies untuk Prisma
RUN apk add --no-cache \
    openssl \
    openssl-dev \
    python3 \
    make \
    g++ \
    curl \
    bash

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Generate Prisma Client untuk platform yang benar
ENV PRISMA_CLI_BINARY_TARGETS=linux-musl
RUN npx prisma generate

# Copy source code
COPY . .

# Expose port
EXPOSE 3001

# Development command
CMD ["npm", "run", "start:dev"]

# Stage 2: Builder
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

# Install build dependencies
RUN apk add --no-cache openssl openssl-dev python3 make g++

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Generate Prisma Client
ENV PRISMA_CLI_BINARY_TARGETS=linux-musl
RUN npx prisma generate

# Copy source code
COPY . .

# Build aplikasi
RUN npm run build

# Stage 3: Production
FROM node:18-alpine AS production

WORKDIR /usr/src/app

# Install runtime dependencies
RUN apk add --no-cache openssl

# Copy dari builder stage
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/package*.json ./
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma

# Generate Prisma Client untuk production
ENV PRISMA_CLI_BINARY_TARGETS=linux-musl
RUN npx prisma generate

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Chown files
RUN chown -R nestjs:nodejs /usr/src/app
USER nestjs

EXPOSE 3001

CMD ["node", "dist/main.js"]