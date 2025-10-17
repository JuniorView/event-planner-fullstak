# Dockerfile (Backend)

# 1. Base image
FROM node:20-alpine

# 2. Arbeitsverzeichnis
WORKDIR /app

# 3. Dependencies installieren
COPY package*.json ./
RUN npm install

# 4. Quellcode kopieren
COPY . .

# 5. Port freigeben (Backend läuft z. B. auf Port 5000)
EXPOSE 5000

# 6. Startbefehl
CMD ["npm", "run", "start"]
