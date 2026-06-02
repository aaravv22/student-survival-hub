import { Router } from 'express';
import { createProduct, getProducts, getProduct, updateProduct, deleteProduct, toggleWishlist, getWishlist, getMyProducts } from '../controllers/product.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

router.get('/', optionalAuth, getProducts);
router.get('/my-products', authenticate, getMyProducts);
router.get('/wishlist', authenticate, getWishlist);
router.get('/:id', optionalAuth, getProduct);
router.post('/', authenticate, createProduct);
router.put('/:id', authenticate, updateProduct);
router.delete('/:id', authenticate, deleteProduct);
router.post('/:id/wishlist', authenticate, toggleWishlist);

export { router as productRoutes };
