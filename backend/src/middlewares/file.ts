import { randomUUID } from 'crypto';
import { mkdir } from 'fs';
import multer from 'multer';
import BadRequestError from '../errors/bad-request-error';
import { tempDir } from '../utils/files';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// расширение берём из типа файла, а не из пользовательского имени
const extensions = new Map([
  ['image/png', '.png'],
  ['image/jpg', '.jpg'],
  ['image/jpeg', '.jpg'],
  ['image/gif', '.gif'],
  ['image/svg+xml', '.svg'],
]);

export default multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      mkdir(tempDir, { recursive: true }, (error) => callback(error, tempDir));
    },
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${extensions.get(file.mimetype)}`);
    },
  }),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (extensions.has(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new BadRequestError('Недопустимый тип файла'));
    }
  },
});
