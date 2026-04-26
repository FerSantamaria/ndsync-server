import { Router, Response } from 'express';
import multer from 'multer';
import { MAX_FILE_SIZE } from '../config.js';
import { saveFile } from '../services/backup.js';
import { UploadRequest } from '../types.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
});

router.post('/upload', upload.single('save'), (req: UploadRequest, res: Response): void => {
  if (!req.file) {
    res.status(400).json({ error: 'No file provided' });
    return;
  }

  const consoleName = req.body.console;
  const gameName = req.body.game;

  if (!consoleName || !gameName) {
    res.status(400).json({ error: 'Missing console or game name' });
    return;
  }

  try {
    const filename = saveFile(consoleName, gameName, req.file.buffer);

    res.json({
      success: true,
      message: 'Save file uploaded successfully',
      file: filename,
      path: `${consoleName}/${gameName}/${filename}`,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'Failed to save file',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
