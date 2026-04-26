# NDSync Server

A local network save file backup server for Nintendo DS with automatic service discovery.

Your modded DS automatically discovers the server via mDNS and uploads save files to your Mac over your home network. Saves are organized by console and game, with automatic rotation keeping the last 5 backups per game.

## Requirements

- Node.js 24+
- Modded DS with TwilightMenu++ and WiFi configured

## Setup

```bash
npm install
```

## Usage

**Development** (hot reload):
```bash
npm run dev
```

**Production**:
```bash
npm run build
npm start
```

The server starts on port `3000` and advertises itself as `savesyncd.local` on your local network.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| POST | `/upload` | Upload a save file |
| GET | `/backups` | List all backups |

### POST /upload

Multipart form data:

| Field | Type | Description |
|-------|------|-------------|
| `save` | file | Save file binary |
| `console` | string | Console name (e.g. `gb`, `gba`, `ds`) |
| `game` | string | Game name (e.g. `pokemon-red`) |

## Storage

Saves are stored under `~/NDSync/`:

```
~/NDSync/
├── gb/
│   └── pokemon-red/
│       ├── pokemon-red_2024-01-15T10-30-00-000Z.sav
│       └── pokemon-red_2024-01-15T11-00-00-000Z.sav
├── gba/
└── ds/
```

Only the 5 most recent saves per game are kept.

## Project Structure

```
src/
├── config.ts              # Port, directories, limits
├── types.ts               # Shared TypeScript interfaces
├── app.ts                 # Express app and route wiring
├── save-sync-server.ts    # Entry point: server start, mDNS, shutdown
├── services/
│   └── backup.ts          # File system logic
└── routes/
    ├── health.ts
    ├── upload.ts
    └── backups.ts
```

## Troubleshooting

**Port in use:** `lsof -i :3000`

**mDNS not working:** Ensure both Mac and DS are on the same WiFi network and your firewall allows UDP port 5353.

**DS can't connect:** Verify WiFi is configured in TwilightMenu++ and check the server is up: `curl http://localhost:3000/health`
