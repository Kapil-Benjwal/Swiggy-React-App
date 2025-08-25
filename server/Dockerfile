FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY .env.example ./.env
ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "src/index.js"]

