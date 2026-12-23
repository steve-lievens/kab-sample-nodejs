FROM node:lts-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY app.js server.js ./
COPY public ./public

ENV NODE_ENV=production
USER 1000
EXPOSE 3000
CMD ["node", "server.js"]
