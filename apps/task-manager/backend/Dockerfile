
FROM node:24-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy backend source code
COPY . .

EXPOSE 3000

CMD ["npm", "start"]
