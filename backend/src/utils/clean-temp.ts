import { readdir, rm, stat } from 'fs/promises';
import cron from 'node-cron';
import path from 'path';
import { tempDir } from './files';

const MAX_AGE_MS = 60 * 60 * 1000;

const cleanTemp = async () => {
  try {
    const names = await readdir(tempDir);
    await Promise.all(names.map(async (name) => {
      const file = path.join(tempDir, name);
      const { mtimeMs } = await stat(file);
      if (Date.now() - mtimeMs > MAX_AGE_MS) {
        await rm(file, { force: true });
      }
    }));
  } catch (error) {
    process.stderr.write(`Не удалось очистить временную папку: ${error}\n`);
  }
};

/** Раз в час удаляет из временной папки файлы старше часа */
export default function scheduleTempCleanup() {
  cron.schedule('0 * * * *', cleanTemp);
}
