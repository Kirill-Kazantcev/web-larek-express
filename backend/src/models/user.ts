import { model, Schema } from 'mongoose';
import validator from 'validator';

export interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: { token: string }[];
}

const tokenSchema = new Schema<IUser['tokens'][number]>({
  token: { type: String, required: [true, 'Поле "token" должно быть заполнено'] },
}, { _id: false });

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    default: 'Ё-мое',
    minlength: [2, 'Минимальная длина поля "name" - 2'],
    maxlength: [30, 'Максимальная длина поля "name" - 30'],
  },
  email: {
    type: String,
    unique: true,
    required: [true, 'Поле "email" должно быть заполнено'],
    validate: {
      validator: (value: string) => validator.isEmail(value),
      message: 'Поле "email" должно быть корректным адресом почты',
    },
  },
  password: {
    type: String,
    required: [true, 'Поле "password" должно быть заполнено'],
    minlength: [6, 'Минимальная длина поля "password" - 6'],
    select: false,
  },
  tokens: {
    type: [tokenSchema],
    select: false,
  },
}, { versionKey: false });

export default model<IUser>('user', userSchema);
