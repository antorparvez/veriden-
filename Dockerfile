FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
COPY apps/server/package*.json ./apps/server/
COPY packages/core/package*.json ./packages/core/
COPY packages/sdk/package*.json ./packages/sdk/
RUN npm install

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build --workspace=apps/server

FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/apps/server/.next ./apps/server/.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/server/package.json ./apps/server/package.json

EXPOSE 3000
CMD ["npm", "run", "start", "--workspace=apps/server"]
