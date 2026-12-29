import { Error as MongooseError } from 'mongoose';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';

/** Превращает ошибки базы данных в HTTP-ошибки, остальные возвращает без изменений */
export default function handleDbError(error: unknown, conflictMessage: string): unknown {
  if (error instanceof MongooseError.ValidationError || error instanceof MongooseError.CastError) {
    return new BadRequestError(error.message);
  }
  if (error instanceof Error && error.message.includes('E11000')) {
    return new ConflictError(conflictMessage);
  }
  return error;
}
