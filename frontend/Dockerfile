FROM node:20-alpine

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json ./
RUN npm install --legacy-peer-deps

ARG NEXT_PUBLIC_API_URL=http://localhost:8001/api
ARG NEXT_PUBLIC_MEDIA_BASE=http://localhost:8001
# Local docker: the container cannot reach "localhost:8001" server-side, so skip the image optimizer.
ARG NEXT_IMAGE_UNOPTIMIZED=true

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_MEDIA_BASE=$NEXT_PUBLIC_MEDIA_BASE
ENV NEXT_IMAGE_UNOPTIMIZED=$NEXT_IMAGE_UNOPTIMIZED

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
