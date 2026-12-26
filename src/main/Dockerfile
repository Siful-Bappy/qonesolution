# Optional: run the website in Docker (for a VPS or any Docker host).
#   docker compose up -d --build
# Website + dashboard on http://localhost:4000

# ---- build the React site
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- small production image: API server + built site
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=4000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY server/index.js server/store.js server/defaultContent.js ./server/
RUN mkdir -p server/data server/uploads && chown -R node:node server/data server/uploads
USER node
# Content, enquiries and uploaded images live here: keep them on volumes.
VOLUME ["/app/server/data", "/app/server/uploads"]
EXPOSE 4000
CMD ["node", "server/index.js"]
