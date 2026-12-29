import { RequestHandler } from 'express';
import NotFoundError from '../errors/not-found-error';
import Product, { IProduct, removeUnusedImage } from '../models/product';
import { copyFromTemp, removeImage, removeTemp } from '../utils/files';
import handleDbError from '../utils/handle-db-error';

const CONFLICT_MESSAGE = 'Товар с таким названием уже существует';
const NOT_FOUND_MESSAGE = 'Товар не найден';

type ProductParams = { productId: string };

export const getProducts: RequestHandler = async (_req, res, next) => {
  try {
    const items = await Product.find({});
    res.send({ items, total: items.length });
  } catch (error) {
    next(error);
  }
};

export const createProduct: RequestHandler<unknown, unknown, IProduct> = async (req, res, next) => {
  const { fileName } = req.body.image;
  let copied = false;
  try {
    copied = await copyFromTemp(fileName);
    const product = await Product.create(req.body);
    await removeTemp(fileName);
    res.status(201).send(product);
  } catch (error) {
    if (copied) {
      await removeImage(fileName);
    }
    next(handleDbError(error, CONFLICT_MESSAGE));
  }
};

export const updateProduct: RequestHandler<ProductParams, unknown, Partial<IProduct>> = async (
  req,
  res,
  next,
) => {
  const { productId } = req.params;
  const fileName = req.body.image?.fileName;
  let copied = false;
  try {
    const current = await Product.findById(productId);
    if (!current) {
      return next(new NotFoundError(NOT_FOUND_MESSAGE));
    }
    if (fileName) {
      copied = await copyFromTemp(fileName);
    }
    const product = await Product.findByIdAndUpdate(productId, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      if (fileName && copied) {
        await removeImage(fileName);
      }
      return next(new NotFoundError(NOT_FOUND_MESSAGE));
    }
    if (fileName) {
      await removeTemp(fileName);
      if (current.image.fileName !== fileName) {
        await removeUnusedImage(current.image.fileName);
      }
    }
    return res.send(product);
  } catch (error) {
    if (fileName && copied) {
      await removeImage(fileName);
    }
    return next(handleDbError(error, CONFLICT_MESSAGE));
  }
};

export const deleteProduct: RequestHandler<ProductParams> = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);
    if (!product) {
      return next(new NotFoundError(NOT_FOUND_MESSAGE));
    }
    return res.send(product);
  } catch (error) {
    return next(handleDbError(error, CONFLICT_MESSAGE));
  }
};
