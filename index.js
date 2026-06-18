const { createClient } = require('bedrock-protocol');
const express = require('express');

// We use this variable to track the bot's real-time state!
let botStatus = "STARTING (Attempting to connect...)";

// ==========================================
// WEB SERVER (To keep free hosts awake)
// ==========================================
const app = express();

// Now, the web page will actually tell you if the bot is in the server!
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: sans-serif; padding: 20px;">
            <h2>🤖 Minecraft AFK Bot Monitor</h2>
            <p style="font-size: 18px;">Current Status: <strong style="color: blue;">${botStatus}</strong></p>
            <p style="color: gray;">Server: YTomega.aternos.me</p>
        </div>
    `);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Web server listening on port ${PORT}`));

// ==========================================
// AFK BOT CONFIGURATION
// ==========================================
const MC_VERSION = '26.30'; // Target Bedrock version
const HOST = 'YTomega.aternos.me';
const MC_PORT = 30799;
const BOT_NAME = 'ServerAFKBot';
const OFFLINE_MODE = true;

console.log(`Starting AFK Bot (v${MC_VERSION})... Attempting to connect to ${HOST}:${MC_PORT}`);

const client = createClient({
  host: HOST,
  port: MC_PORT,
  username: BOT_NAME,
  offline: OFFLINE_MODE,
  // Skip the initial ping to reduce timeout issues on Aternos
  skipPing: true
});

client.on('connect', () => {
  console.log(`[SUCCESS] Connected to ${HOST}:${MC_PORT}!`);
  botStatus = "CONNECTED (Logging in...)";
});

client.on('spawn', () => {
  console.log(`[SPAWN] ${BOT_NAME} has spawned into the world!`);
  botStatus = "🟩 IN GAME (AFK Active & Keeping Server Alive)";
  
  // Sends a periodic ping to keep the connection alive
  setInterval(() => {
    console.log(`[PING] Staying active...`);
  }, 60000);
});

client.on('disconnect', (packet) => {
  console.log(`[DISCONNECT] The bot was disconnected:`, packet.message);
  botStatus = `🟥 DISCONNECTED: ${packet.message}`;
});

client.on('error', (err) => {
  console.error(`[ERROR] An error occurred:`, err);
  botStatus = `🟥 ERROR: ${err.message}`;
});
