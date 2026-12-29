import { Router } from 'express';
import {
  createProduct, deleteProduct, getProducts, updateProduct,
} from '../controllers/products';
import auth from '../middlewares/auth';
import { validateProductBody, validateProductId, validateProductUpdateBody } from '../middlewares/validation';

const router = Router();

router.get('/', getProducts);
router.post('/', auth, validateProductBody, createProduct);
router.patch('/:productId', auth, validateProductId, validateProductUpdateBody, updateProduct);
router.delete('/:productId', auth, validateProductId, deleteProduct);

export default router;
