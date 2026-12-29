import dotenv from 'dotenv';
import ms from 'ms';

dotenv.config({ quiet: true });

const secret = (name: string): string => {
  const value = process.env[name];
  if (value) {
    return value;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Не задана переменная окружения ${name}`);
  }
  return `dev-${name}`;
};

export default {
  port: Number(process.env.PORT) || 3000,
  dbAddress: process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek',
  uploadPath: process.env.UPLOAD_PATH || 'images',
  uploadPathTemp: process.env.UPLOAD_PATH_TEMP || 'temp',
  originAllow: process.env.ORIGIN_ALLOW || 'http://localhost:5173',
  accessToken: {
    secret: secret('AUTH_ACCESS_TOKEN_SECRET'),
    expiry: (process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m') as ms.StringValue,
  },
  refreshToken: {
    secret: secret('AUTH_REFRESH_TOKEN_SECRET'),
    expiry: (process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d') as ms.StringValue,
  },
};
