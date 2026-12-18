FROM node:22-slim

WORKDIR /app

# Install all dependencies (including vite/tailwindcss/tsx for build & server runtime)
COPY package.json ./
RUN npm install --include=dev --legacy-peer-deps

# Copy application source
COPY . .

# Build Vite frontend into dist/
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npx", "tsx", "server.ts"]
