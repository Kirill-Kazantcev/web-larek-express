import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import config from './config';
import NotFoundError from './errors/not-found-error';
import errorHandler from './middlewares/error-handler';
import { errorLogger, requestLogger } from './middlewares/logger';
import authRouter from './routes/auth';
import orderRouter from './routes/order';
import productRouter from './routes/product';
import uploadRouter from './routes/upload';
import scheduleTempCleanup from './utils/clean-temp';

const app = express();

app.use(requestLogger);
app.use(cors({ origin: config.originAllow, credentials: true }));
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res) => {
    // загруженный SVG не должен выполнять скрипты при открытии по прямой ссылке
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
}));
app.use(express.json());
app.use(cookieParser());

app.use('/auth', authRouter);
app.use('/upload', uploadRouter);
app.use('/product', productRouter);
app.use('/order', orderRouter);
app.use((_req, _res, next) => next(new NotFoundError('Маршрут не найден')));

app.use(errorLogger);
app.use(errorHandler);

const start = async () => {
  try {
    await mongoose.connect(config.dbAddress);
    scheduleTempCleanup();
    app.listen(config.port);
  } catch (error) {
    process.stderr.write(`Не удалось запустить сервер: ${error}\n`);
    process.exit(1);
  }
};

start();
