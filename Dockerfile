FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY db.js auth.js app.js server.js validation.js seed.js ./
COPY public ./public
RUN mkdir /data && chown node:node /data
USER node
ENV DB_PATH=/data/projects.db
EXPOSE 3000
CMD ["node", "server.js"]
