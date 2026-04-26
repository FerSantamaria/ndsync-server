import mdns from 'mdns';
import app from './app.js';
import { PORT, BACKUP_DIR } from './config.js';
import { ensureBackupDir } from './services/backup.js';

ensureBackupDir();

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Save sync server running on port ${PORT}`);
  console.log(`Backup directory: ${BACKUP_DIR}`);

  const advertiser = mdns.createAdvertisement(mdns.tcp('http'), PORT, {
    name: 'savesyncd',
    txtRecord: {
      version: '1.0',
      description: 'DS Save File Sync Server',
    },
  });

  advertiser.start();
  console.log('mDNS service advertised as: savesyncd.local');

  process.on('SIGINT', () => {
    console.log('Shutting down...');
    advertiser.stop();
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });
});
