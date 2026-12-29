import { Request } from 'express';
import expressWinston from 'express-winston';
import winston from 'winston';

// токены и куки не должны попадать в логи
const hideSecrets = (req: Request, propName: string) => {
  const value = req[propName as keyof Request];
  if (propName !== 'headers') {
    return value;
  }
  return Object.fromEntries(
    Object.entries(req.headers).filter(([name]) => !['authorization', 'cookie'].includes(name)),
  );
};

export const requestLogger = expressWinston.logger({
  transports: [new winston.transports.File({ filename: 'request.log' })],
  format: winston.format.json(),
  requestFilter: hideSecrets,
});

export const errorLogger = expressWinston.errorLogger({
  transports: [new winston.transports.File({ filename: 'error.log' })],
  format: winston.format.json(),
  requestFilter: hideSecrets,
});
