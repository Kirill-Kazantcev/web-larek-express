import bcrypt from 'bcryptjs';
import { CookieOptions, RequestHandler, Response } from 'express';
import { HydratedDocument, isValidObjectId } from 'mongoose';
import ms from 'ms';
import config from '../config';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import UnauthorizedError from '../errors/unauthorized-error';
import User, { IUser } from '../models/user';
import handleDbError from '../utils/handle-db-error';
import {
  hashToken, signAccessToken, signRefreshToken, verifyRefreshToken,
} from '../utils/tokens';

const COOKIE_NAME = 'refreshToken';
const MAX_SESSIONS = 10;
const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  maxAge: ms(config.refreshToken.expiry),
  path: '/',
};

const publicUser = ({ email, name }: IUser) => ({ email, name });

const sendTokens = async (res: Response, user: HydratedDocument<IUser>, status = 200) => {
  const id = String(user._id);
  const refreshToken = signRefreshToken(id);
  await User.updateOne(
    { _id: id },
    { $push: { tokens: { $each: [{ token: hashToken(refreshToken) }], $slice: -MAX_SESSIONS } } },
    { runValidators: true },
  );
  res.cookie(COOKIE_NAME, refreshToken, cookieOptions);
  res.status(status).send({
    user: publicUser(user),
    success: true,
    accessToken: signAccessToken(id),
  });
};

/** Проверяет refresh-токен из куки и удаляет его из базы */
const revokeRefreshToken = async (token?: string) => {
  if (!token) {
    throw new UnauthorizedError('Необходима авторизация');
  }
  const { _id } = verifyRefreshToken(token);
  if (!isValidObjectId(_id)) {
    throw new BadRequestError('Невалидный id пользователя');
  }
  const hash = hashToken(token);
  const user = await User.findOneAndUpdate(
    { _id, 'tokens.token': hash },
    { $pull: { tokens: { token: hash } } },
  );
  if (user) {
    return user;
  }
  if (!await User.exists({ _id })) {
    throw new NotFoundError('Пользователь не найден');
  }
  throw new UnauthorizedError('Токен отозван');
};

export const register: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    await sendTokens(res, user, 201);
  } catch (error) {
    next(handleDbError(error, 'Пользователь с таким email уже существует'));
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !await bcrypt.compare(password, user.password)) {
      return next(new UnauthorizedError('Неправильные почта или пароль'));
    }
    return await sendTokens(res, user);
  } catch (error) {
    return next(error);
  }
};

export const refreshAccessToken: RequestHandler = async (req, res, next) => {
  try {
    const user = await revokeRefreshToken(req.cookies[COOKIE_NAME]);
    await sendTokens(res, user);
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = async (req, res, next) => {
  try {
    await revokeRefreshToken(req.cookies[COOKIE_NAME]);
    res.cookie(COOKIE_NAME, '', { ...cookieOptions, maxAge: 0 });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser: RequestHandler = async (req, res, next) => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      return next(new NotFoundError('Пользователь не найден'));
    }
    return res.send({ user: publicUser(user), success: true });
  } catch (error) {
    return next(handleDbError(error, 'Конфликт данных пользователя'));
  }
};
