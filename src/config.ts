import path from 'path';

export const PORT = 3000;
export const BACKUP_DIR = path.join(process.env.HOME || '', 'NDSync');
export const MAX_BACKUPS = 5;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
