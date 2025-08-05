FROM node:20-alpine AS builder

# Set the working directory in the container to /app.
WORKDIR /app

# Copy package.json and package-lock.json to the working directory.
# The wildcard '*' ensures both files are copied.
COPY package*.json ./

# Install project dependencies.
# 'npm ci' is often recommended for CI/CD environments as it uses the package-lock.json
# for deterministic builds, but 'npm install' is also fine.
RUN npm install

# Copy the rest of the application's source code to the working directory.
COPY . .

# Build the application for production.
# This command will create a 'dist' directory with the optimized static assets.
RUN npm run build

# ---- Stage 2: Production Stage ----
# Use a lightweight Nginx image to serve the static files.
FROM nginx:stable-alpine

# Copy the build output (the 'dist' folder) from the 'builder' stage
# to the default Nginx public HTML directory.
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy the custom Nginx configuration file.
# This ensures that routing for single-page applications works correctly.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 to allow traffic to the Nginx server.
EXPOSE 3000

# The default command for the nginx image is to start the server.
# This command keeps the container running in the foreground.
CMD ["nginx", "-g", "daemon off;"]
