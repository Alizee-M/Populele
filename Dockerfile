# Serveur maison : l'app, les comptes et les données (Portainer, Docker).
FROM node:22-alpine
WORKDIR /app
COPY server.mjs index.html manifest.webmanifest sw.js icon.svg icon-180.png ./
COPY css css
COPY js js
RUN mkdir /data && chown node /data
VOLUME /data
USER node
ENV PORT=8095
CMD ["node", "server.mjs"]
