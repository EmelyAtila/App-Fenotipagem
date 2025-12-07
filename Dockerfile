# Multi-stage Dockerfile for Fenotipagem de Plantas
# Stage 1: Build frontend
FROM node:22-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install pnpm and dependencies
RUN npm install -g pnpm@10.4.1
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build frontend
RUN pnpm run build

# Stage 2: Production image with Node.js and Python
FROM node:22-alpine

# Install Python and build dependencies
RUN apk add --no-cache \
    python3 \
    py3-pip \
    py3-numpy \
    python3-dev \
    g++ \
    make \
    cmake \
    gcc \
    musl-dev \
    linux-headers \
    libffi-dev \
    openssl-dev \
    jpeg-dev \
    zlib-dev \
    freetype-dev \
    lcms2-dev \
    openjpeg-dev \
    tiff-dev \
    tk-dev \
    tcl-dev

WORKDIR /app

# Copy package files and install Node.js dependencies
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm@10.4.1
RUN pnpm install --frozen-lockfile --prod

# Copy Python requirements and install
COPY python/requirements.txt ./python/
RUN python3 -m pip install --no-cache-dir -r python/requirements.txt

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/dist ./dist

# Copy backend code
COPY server ./server
COPY drizzle ./drizzle
COPY shared ./shared
COPY python ./python

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production

# Start the application
CMD ["node", "dist/index.js"]
