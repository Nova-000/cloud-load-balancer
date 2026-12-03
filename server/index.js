const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;
const SERVER_NAME = process.env.SERVER_NAME || 'Unknown Server';

// Reads the full server list from start.sh (e.g., "Server-1:3001,Server-2:3002,Server-3:3003")
const ALL_SERVERS = (process.env.ALL_SERVERS || '')
    .split(',')
    .filter(Boolean)
    .map(entry => {
        const [name, port] = entry.split(':');
        return { name, port: Number(port) };
    });

app.get('/', (req, res) => {
    res.send(`
        <div style="text-align: center; font-family: sans-serif; margin-top: 50px;">
            <h1>Hello from ${SERVER_NAME}!</h1>
            <p>Nginx successfully routed your traffic here.</p>
            <div style="display: inline-block; background: #007bff; color: white; padding: 10px 20px; border-radius: 5px;">
                Internal Port: ${PORT}
            </div>
        </div>
    `);
});

// Individual health check
app.get('/health', (req, res) => {
    res.json({
        server: SERVER_NAME,
        port: Number(PORT),
        status: 'UP',
        uptimeSeconds: Math.floor(process.uptime())
    });
});

// Aggregated health check for ALL servers
app.get('/status', async (req, res) => {
    const results = await Promise.all(
        ALL_SERVERS.map(async (srv) => {
            try {
                const response = await fetch(`http://127.0.0.1:${srv.port}/health`, {
                    signal: AbortSignal.timeout(1000)
                });
                if (!response.ok) throw new Error('Unhealthy');
                return await response.json();
            } catch {
                return {
                    server: srv.name,
                    port: srv.port,
                    status: 'DOWN',
                    uptimeSeconds: 0
                };
            }
        })
    );

    const healthyCount = results.filter(s => s.status === 'UP').length;

    res.json({
        handledBy: SERVER_NAME,
        totalServers: results.length,
        healthyServers: healthyCount,
        servers: results
    });
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`${SERVER_NAME} listening on 127.0.0.1:${PORT}`);
});