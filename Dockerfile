FROM node:24-alpine
WORKDIR /app
COPY tools/chat/server.js tools/chat/server.js
COPY tools/site/piloto.js tools/site/piloto.js
COPY dados/loja.json dados/loja.json
ENV HOST_CHAT=0.0.0.0 CHAT_ALLOWED_ORIGIN=https://lojaencaixe.com.br
USER node
CMD ["node","tools/chat/server.js"]
