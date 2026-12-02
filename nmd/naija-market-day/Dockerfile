# One image for both services: the API (node server/index.js) and the website (next start).
# docker compose up -d --build   (see docker-compose.yml)
FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# The website forwards /api to the API service; the name matches docker-compose.yml.
ARG API_URL=http://api:3000
ENV API_URL=$API_URL
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npx", "next", "start", "-p", "3000"]
