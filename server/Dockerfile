FROM node:22-alpine
WORKDIR /app
COPY relay.js .
RUN mkdir /letters && chown node /letters
USER node
ENV HOST=0.0.0.0 PORT=8787 DATA_DIR=/letters
VOLUME /letters
EXPOSE 8787
CMD ["node", "relay.js"]
