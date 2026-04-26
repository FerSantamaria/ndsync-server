import fs from 'fs';
import path from 'path';
import { BACKUP_DIR, MAX_BACKUPS } from '../config.js';
import { Backup, FileInfo } from '../types.js';

export function ensureBackupDir(): void {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    console.log(`Created backup directory: ${BACKUP_DIR}`);
  }
}

export function saveFile(consoleName: string, gameName: string, buffer: Buffer): string {
  const gameDir = path.join(BACKUP_DIR, consoleName, gameName);
  if (!fs.existsSync(gameDir)) {
    fs.mkdirSync(gameDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${gameName}_${timestamp}.sav`;
  const filepath = path.join(gameDir, filename);

  fs.writeFileSync(filepath, buffer);
  console.log(`Saved: ${filepath}`);

  rotateBackups(gameDir);

  return filename;
}

function rotateBackups(gameDir: string): void {
  const files = fs
    .readdirSync(gameDir)
    .map((f) => ({
      name: f,
      path: path.join(gameDir, f),
      time: fs.statSync(path.join(gameDir, f)).mtime.getTime(),
    }))
    .sort((a, b) => b.time - a.time);

  while (files.length > MAX_BACKUPS) {
    const oldFile = files.pop();
    if (oldFile) {
      fs.unlinkSync(oldFile.path);
      console.log(`Deleted old save: ${oldFile.name}`);
    }
  }
}

export function listBackups(): Backup {
  const backups: Backup = {};
  const consoles = fs.readdirSync(BACKUP_DIR);

  consoles.forEach((consoleName) => {
    const consoleDir = path.join(BACKUP_DIR, consoleName);
    if (!fs.statSync(consoleDir).isDirectory()) return;

    backups[consoleName] = {};
    const games = fs.readdirSync(consoleDir);

    games.forEach((gameName) => {
      const gameDir = path.join(consoleDir, gameName);
      if (!fs.statSync(gameDir).isDirectory()) return;

      const saves: FileInfo[] = fs
        .readdirSync(gameDir)
        .map((f) => ({
          name: f,
          size: fs.statSync(path.join(gameDir, f)).size,
          modified: fs.statSync(path.join(gameDir, f)).mtime,
        }))
        .sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime());

      backups[consoleName][gameName] = saves;
    });
  });

  return backups;
}
