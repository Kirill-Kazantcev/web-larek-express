import { isCelebrateError } from 'celebrate';
import { ErrorRequestHandler } from 'express';
import { MulterError } from 'multer';

interface IHttpError extends Error {
  statusCode?: number;
  status?: number;
}

const errorHandler: ErrorRequestHandler = (error: IHttpError, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (isCelebrateError(error)) {
    const message = Array.from(error.details.values()).map((detail) => detail.message).join('; ');
    return res.status(400).send({ message });
  }

  if (error instanceof MulterError) {
    return res.status(400).send({ message: `Ошибка загрузки файла: ${error.message}` });
  }

  // status выставляет body-parser, например при невалидном JSON
  const statusCode = error.statusCode || error.status || 500;
  const message = statusCode === 500 ? 'На сервере произошла ошибка' : error.message;
  return res.status(statusCode).send({ message });
};

export default errorHandler;
