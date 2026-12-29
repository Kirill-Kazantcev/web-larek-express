import { celebrate, Joi, Segments } from 'celebrate';
import config from '../config';

const objectId = Joi.string().hex().length(24);

// только файл непосредственно из папки картинок, без переходов по каталогам
const imagePath = new RegExp(`^/${config.uploadPath}/[^/\\\\]+\\.(png|jpe?g|gif|svg)$`, 'i');

const productFields = {
  title: Joi.string().min(2).max(30),
  image: Joi.object({
    fileName: Joi.string().pattern(imagePath).required(),
    originalName: Joi.string().required(),
  }),
  category: Joi.string(),
  description: Joi.string().allow(''),
  price: Joi.number().min(0).allow(null),
};

export const validateProductBody = celebrate({
  [Segments.BODY]: Joi.object(productFields)
    .fork(['title', 'image', 'category'], (field) => field.required()),
});

export const validateProductUpdateBody = celebrate({
  [Segments.BODY]: Joi.object(productFields),
});

export const validateProductId = celebrate({
  [Segments.PARAMS]: Joi.object({ productId: objectId.required() }),
});

export const validateRegisterBody = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().min(2).max(30),
    email: Joi.string().email().required(),
    // bcrypt учитывает только первые 72 байта пароля
    password: Joi.string().min(6).max(72).required(),
  }),
});

export const validateLoginBody = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
});

export const validateOrderBody = celebrate({
  [Segments.BODY]: Joi.object({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    total: Joi.number().required(),
    items: Joi.array().items(objectId.required()).min(1).required(),
  }),
});
