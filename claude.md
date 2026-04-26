# NDSync Server

A local network save file backup server for Nintendo DS with automatic service discovery.

## Overview

NDSync is a TypeScript/Node.js server that allows your modded DS to automatically discover and upload save files to your Mac over your local network. Saves are organized by console and game, with automatic rotation keeping only the last 5 backups per game.

## Features

- **Automatic Service Discovery**: DS app discovers the server via mDNS without hardcoded IP addresses
- **Local Network Only**: Simple, secure backup within your home network
- **Organized Storage**: Saves stored as `~/NDSync/{console}/{game}/{timestamp}.sav`
- **Auto-Rotation**: Automatically keeps only the last 5 saves per game
- **REST API**: Simple HTTP endpoints for uploading and listing backups

## Project Structure

```
.
├── src/
│   └── save-sync-server.ts    # Main server code
├── dist/                      # Compiled JavaScript (generated)
├── package.json               # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── claude.md                 # This file
```

## Requirements

- Node.js 24+
- npm or yarn
- Modded DS with TwilightMenu++ and WiFi configured
- Saves stored on SD card at `/roms/{consoleName}/saves`

## Installation

1. Clone or copy this project to your Mac
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Development (with hot reload)

```bash
npm run dev
```

The server will start on port 3000 and advertise itself as `savesyncd.local` on your local network.

### Production Build

```bash
npm run build
npm start
```

## Configuration

### Port

Default: `3000`

To change, modify `PORT` constant in `src/save-sync-server.ts`.

### Backup Directory

Default: `~/NDSync`

To change, modify `BACKUP_DIR` constant in `src/save-sync-server.ts`.

### Max Backups Per Game

Default: `5` backups kept per game

To change, modify the `while (files.length > 5)` condition in `src/save-sync-server.ts`.

### Max File Size

Default: `10MB`

To change, modify the `limits: { fileSize: ... }` in multer configuration.

## API Endpoints

### Health Check

```bash
GET /health
```

Returns: `{ status: "ok", timestamp: "2024-01-15T10:30:00.000Z" }`

### Upload Save

```bash
POST /upload
Content-Type: multipart/form-data

Body:
- save: (binary file)
- console: (string) console name (e.g., "gb", "gba", "ds")
- game: (string) game name (e.g., "pokemon-red")
```

Returns:
```json
{
  "success": true,
  "message": "Save file uploaded successfully",
  "file": "pokemon-red_2024-01-15T10-30-00-000Z.sav",
  "path": "gb/pokemon-red/pokemon-red_2024-01-15T10-30-00-000Z.sav"
}
```

### List All Backups

```bash
GET /backups
```

Returns:
```json
{
  "gb": {
    "pokemon-red": [
      {
        "name": "pokemon-red_2024-01-15T10-30-00-000Z.sav",
        "size": 8192,
        "modified": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

## mDNS Service Discovery

The server advertises itself as `savesyncd.local` on your local network. Your DS app can discover and connect to this hostname automatically without needing to know the server's IP address.

To manually test mDNS discovery:
```bash
# Requires Bonjour/mDNS browser or `dns-sd` command
dns-sd -B _http._tcp local.
```

## Storage Format

Saves are organized hierarchically:

```
~/NDSync/
├── gb/
│   ├── pokemon-red/
│   │   ├── pokemon-red_2024-01-15T10-30-00-000Z.sav
│   │   ├── pokemon-red_2024-01-15T11-00-00-000Z.sav
│   │   └── ...
│   └── zelda-links-awakening/
│       └── ...
├── gba/
├── ds/
└── ...
```

Timestamps are in ISO 8601 format with colons replaced by hyphens for filesystem compatibility.

## Troubleshooting

### Server won't start
- Check if port 3000 is already in use: `lsof -i :3000`
- Ensure Node.js 24+ is installed: `node --version`

### mDNS not working
- Ensure both Mac and DS are on the same WiFi network
- Check firewall settings allow mDNS (UDP port 5353)
- Try accessing via IP address directly if needed

### DS can't connect
- Verify WiFi is configured in TwilightMenu++ settings
- Check that server is running: `curl http://localhost:3000/health`
- Try pinging the server from Mac: `ping savesyncd.local`

### Save uploads failing
- Check file size is under 10MB limit
- Ensure `~/NDSync` directory is writable
- Check server logs for detailed error messages

## Development Notes

- Built with Express.js for HTTP server
- Uses Multer for file upload handling
- mDNS service discovery via `mdns` package
- TypeScript with strict type checking
- ES2022 modules (Node 24 compatible)

## Future Enhancements

- Google Drive sync integration
- Web UI for managing backups
- Save restore functionality
- Multi-device sync
- Compression for save archives

## License

MIT
