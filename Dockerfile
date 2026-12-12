# Diapocalypse: build decks, export PDFs, take screenshots and terminal captures without installing
# Node, Chromium or tmux. See the "Docker" section of README.md.
#   docker build -t diapocalypse .
#   docker run --rm -v "$PWD/slides/my-talk:/slides" -v "$PWD/out:/out" -e NAME=my-talk diapocalypse all
FROM node:24-bookworm-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      chromium tmux fonts-dejavu-core fonts-noto-color-emoji ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app/web
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force

COPY web/ ./
COPY slides/demo/ /app/slides/demo/
COPY docker/chrome /usr/local/bin/chrome
COPY docker/entrypoint.sh /usr/local/bin/diapocalypse
# Builds without /out mounted go to /app/dist, writable by any user.
RUN mkdir -p /app/dist && chmod 1777 /app/dist

ENV CHROME=/usr/local/bin/chrome
ENTRYPOINT ["/usr/local/bin/diapocalypse"]
CMD ["build"]
