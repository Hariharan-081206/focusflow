# Use Node 20 (same as your CI jobs)
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy only package files first (better for caching)
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the backend source code
COPY . .

# Expose the port your backend runs on (change if needed)
EXPOSE 5000

# Start the app (make sure you have "start" in backend/package.json)
CMD ["npm", "start"]
