FROM node:22-slim

# Install Nginx and gettext-base (for envsubst)
RUN apt-get update && apt-get install -y nginx gettext-base && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /usr/src/app

# Copy project files
COPY . .

# Grant execution permission to the startup script
RUN chmod +x start.sh

# Start the container
CMD ["./start.sh"]