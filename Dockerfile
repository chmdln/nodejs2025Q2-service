# Use official Node image (LTS)
FROM node:20-alpine AS builder
# Set working directory
WORKDIR /app

# Install build tools for bcrypt
# RUN apk add --no-cache python3 make g++ bash

# Copy package files
COPY package*.json ./
# Install dependencies
RUN npm ci

# Copy source code
COPY . .
# Build TypeScript
RUN rm -rf dist && npm run build

FROM node:20-alpine
WORKDIR /app

# Copy only the compiled code and node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
COPY doc ./doc
COPY tsconfig.json ./tsconfig.json


# Also copy src for ts-node migrations
COPY src ./src

# Expose port
EXPOSE 4000
# Run the app
CMD ["sh", "-c", "npm run migration:run && npm run start:prod"]
