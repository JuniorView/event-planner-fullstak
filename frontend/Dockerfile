# Dockerfile (Frontend)

# 1. Base image
FROM node:20-alpine

# 2. Arbeitsverzeichnis
WORKDIR /app

# 3. Dependencies installieren
COPY package*.json ./
RUN npm install

# 4. Quellcode kopieren
COPY . .

# 5. Port freigeben (Vite läuft auf 5173)
EXPOSE 5173

# 6. Startbefehl
CMD ["npm", "run", "dev", "--", "--host"]
