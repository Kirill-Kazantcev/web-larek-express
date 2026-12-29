import { faker } from '@faker-js/faker';
import { RequestHandler } from 'express';
import BadRequestError from '../errors/bad-request-error';
import Product from '../models/product';

interface IOrder {
  payment: 'card' | 'online';
  email: string;
  phone: string;
  address: string;
  total: number;
  items: string[];
}

const createOrder: RequestHandler<unknown, unknown, IOrder> = async (req, res, next) => {
  try {
    const { items, total } = req.body;
    const products = await Product.find({ _id: { $in: items } });
    const prices = new Map(products.map((product) => [String(product._id), product.price]));

    let sum = 0;
    // идём по items, а не по products: один товар может быть заказан несколько раз
    for (let i = 0; i < items.length; i += 1) {
      const id = items[i].toLowerCase();
      const price = prices.get(id);
      if (price === undefined) {
        return next(new BadRequestError(`Товар с id ${id} не найден`));
      }
      if (price === null) {
        return next(new BadRequestError(`Товар с id ${id} не продаётся`));
      }
      sum += price;
    }

    if (sum !== total) {
      return next(new BadRequestError('Неверная сумма заказа'));
    }

    return res.send({ id: faker.string.uuid(), total });
  } catch (error) {
    return next(error);
  }
};

export default createOrder;
