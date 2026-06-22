# STAGE 1: Compiling the React App
FROM node:20-alpine AS build-stage
WORKDIR /app

# Accept API endpoint location during build
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci 
COPY . . 
RUN npm run build

# STAGE 2: Serving compiled HTML/JS/CSS with Nginx
FROM nginx:1.25-alpine

COPY --from=build-stage /app/dist /usr/share/nginx/html

# Copy our custom Nginx routing config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]