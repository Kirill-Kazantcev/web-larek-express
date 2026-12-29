import { constants } from 'fs';
import { copyFile, rm } from 'fs/promises';
import path from 'path';
import config from '../config';

export const tempDir = path.join(__dirname, '..', config.uploadPathTemp);
export const imagesDir = path.join(__dirname, '..', 'public', config.uploadPath);

const inDir = (dir: string, fileName: string) => path.join(dir, path.basename(fileName));

const hasCode = (error: unknown, code: string) => (
  error instanceof Error && 'code' in error && error.code === code
);

/**
 * Копирует файл из временной папки в постоянную и возвращает true, если файл был скопирован.
 * Если во временной папке файла нет (картинка уже лежит в постоянной) — ничего не делает.
 */
export const copyFromTemp = async (fileName: string): Promise<boolean> => {
  try {
    await copyFile(
      inDir(tempDir, fileName),
      inDir(imagesDir, fileName),
      constants.COPYFILE_EXCL,
    );
    return true;
  } catch (error) {
    if (hasCode(error, 'ENOENT') || hasCode(error, 'EEXIST')) {
      return false;
    }
    throw error;
  }
};

export const removeTemp = (fileName: string) => rm(inDir(tempDir, fileName), { force: true });

export const removeImage = (fileName: string) => rm(inDir(imagesDir, fileName), { force: true });
