import { model, Schema } from 'mongoose';
import { removeImage } from '../utils/files';

export interface IImage {
  fileName: string;
  originalName: string;
}

export interface IProduct {
  title: string;
  image: IImage;
  category: string;
  description?: string;
  price: number | null;
}

const imageSchema = new Schema<IImage>({
  fileName: { type: String, required: [true, 'Поле "image.fileName" должно быть заполнено'] },
  originalName: { type: String, required: [true, 'Поле "image.originalName" должно быть заполнено'] },
}, { _id: false });

const productSchema = new Schema<IProduct>({
  title: {
    type: String,
    unique: true,
    required: [true, 'Поле "title" должно быть заполнено'],
    minlength: [2, 'Минимальная длина поля "title" - 2'],
    maxlength: [30, 'Максимальная длина поля "title" - 30'],
  },
  image: {
    type: imageSchema,
    required: [true, 'Поле "image" должно быть заполнено'],
  },
  category: {
    type: String,
    required: [true, 'Поле "category" должно быть заполнено'],
  },
  description: { type: String },
  price: { type: Number, default: null },
}, { versionKey: false });

/** Удаляет картинку, если на неё не ссылается ни один товар */
export const removeUnusedImage = async (fileName: string) => {
  try {
    if (!await model('product').exists({ 'image.fileName': fileName })) {
      await removeImage(fileName);
    }
  } catch (error) {
    // товар уже изменён или удалён, поэтому ошибка очистки не должна ломать ответ
    process.stderr.write(`Не удалось удалить файл ${fileName}: ${error}\n`);
  }
};

productSchema.post('findOneAndDelete', async (product: IProduct | null) => {
  if (product) {
    await removeUnusedImage(product.image.fileName);
  }
});

export default model<IProduct>('product', productSchema);
