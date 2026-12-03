#!/bin/bash
set -e

# 1. Install backend dependencies
cd server
npm install
cd ..

# 2. List of all servers for the aggregated /status endpoint
export ALL_SERVERS="Server-1:3001,Server-2:3002,Server-3:3003,Server-4:3004"

# 3. Boot backend workers
SERVER_NAME="Server-1" PORT=3001 node server/index.js &
SERVER_NAME="Server-2" PORT=3002 node server/index.js &
SERVER_NAME="Server-3" PORT=3003 node server/index.js &
SERVER_NAME="Server-4" PORT=3004 node server/index.js &

# 4. Remove default factory Nginx pages
rm -f /etc/nginx/sites-enabled/default /etc/nginx/sites-available/default /etc/nginx/conf.d/default.conf

# 5. Inject Render's PORT (defaults to 8080 for local/CI testing)
export PORT=${PORT:-8080}
envsubst '${PORT}' < load_balancer/nginx.conf > /etc/nginx/nginx.conf

# 6. Validate Nginx config syntax before starting
nginx -t

# 7. Start Nginx in the foreground
nginx -g 'daemon off;'