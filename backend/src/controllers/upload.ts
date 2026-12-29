import { RequestHandler } from 'express';
import config from '../config';
import BadRequestError from '../errors/bad-request-error';

const uploadFile: RequestHandler = (req, res, next) => {
  if (!req.file) {
    return next(new BadRequestError('Файл не передан'));
  }
  return res.send({
    fileName: `/${config.uploadPath}/${req.file.filename}`,
    // multer читает имя файла как latin1, из-за чего ломается кириллица
    originalName: Buffer.from(req.file.originalname, 'latin1').toString('utf8'),
  });
};

export default uploadFile;
