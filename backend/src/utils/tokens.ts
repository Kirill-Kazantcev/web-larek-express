import { createHash, randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import config from '../config';
import UnauthorizedError from '../errors/unauthorized-error';

export interface ITokenPayload {
  _id: string;
}

type TokenOptions = typeof config.accessToken;

const sign = (_id: string, { secret, expiry }: TokenOptions) => (
  // jwtid делает каждый токен уникальным, даже если два выпущены в одну секунду
  jwt.sign({ _id }, secret, { expiresIn: expiry, jwtid: randomUUID() })
);

const verify = (token: string, { secret }: TokenOptions): ITokenPayload => {
  try {
    const payload = jwt.verify(token, secret) as ITokenPayload;
    return { _id: payload._id };
  } catch (_error) {
    throw new UnauthorizedError('Невалидный или просроченный токен');
  }
};

export const signAccessToken = (_id: string) => sign(_id, config.accessToken);
export const signRefreshToken = (_id: string) => sign(_id, config.refreshToken);
export const verifyAccessToken = (token: string) => verify(token, config.accessToken);
export const verifyRefreshToken = (token: string) => verify(token, config.refreshToken);

/** В базе хранится только хеш refresh-токена */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
