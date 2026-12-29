import { RequestHandler } from 'express';
import UnauthorizedError from '../errors/unauthorized-error';
import { ITokenPayload, verifyAccessToken } from '../utils/tokens';

declare module 'express-serve-static-core' {
  interface Request {
    user?: ITokenPayload;
  }
}

const auth: RequestHandler = (req, _res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return next(new UnauthorizedError('Необходима авторизация'));
  }
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch (error) {
    return next(error);
  }
};

export default auth;
