FROM node:22-slim

WORKDIR /app

# Install all dependencies (explicitly including devDependencies even if NODE_ENV=production is set in Railway)
COPY package.json ./
RUN NPM_CONFIG_PRODUCTION=false npm install --include=dev --legacy-peer-deps

# Copy application source
COPY . .

# Build Vite frontend into dist/
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npx", "tsx", "server.ts"]
