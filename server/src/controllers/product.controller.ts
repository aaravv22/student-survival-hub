import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendApiError, toApiError } from '../lib/api-error';
import { createProductSchema, updateProductSchema } from '../validation';

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, price, category, condition, images, location } = createProductSchema.parse(req.body);

    const product = await prisma.product.create({
      data: {
        title,
        description,
        price,
        category,
        condition,
        images: images || [],
        location,
        sellerId: req.user!.id,
      },
      include: {
        seller: {
          select: { id: true, name: true, avatar: true, college: true },
        },
      },
    });

    res.status(201).json(product);
  } catch (error) {
    const apiError = toApiError(error, 'Failed to create product');
    sendApiError(res, apiError.statusCode, apiError.code, apiError.message, apiError.details);
  }
};

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '12',
      category,
      condition,
      minPrice,
      maxPrice,
      search,
      sort = 'newest',
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = { isActive: true, isSold: false };

    if (category) where.category = category;
    if (condition) where.condition = condition;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'oldest') orderBy = { createdAt: 'asc' };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          seller: {
            select: { id: true, name: true, avatar: true, college: true },
          },
          _count: { select: { wishlists: true } },
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    sendApiError(res, 500, 'PRODUCT_FETCH_FAILED', 'Failed to fetch products');
  }
};

export const getProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    const product = await prisma.product.update({
      where: { id },
      data: { views: { increment: 1 } },
      include: {
        seller: {
          select: { id: true, name: true, avatar: true, college: true, phone: true, email: true },
        },
        _count: { select: { wishlists: true } },
      },
    });

    res.json(product);
  } catch {
    sendApiError(res, 404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }
};

export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { title, description, price, category, condition, images, location, isSold } = updateProductSchema.parse(req.body);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing || existing.sellerId !== req.user!.id) {
      sendApiError(res, 403, 'NOT_AUTHORIZED', 'Not authorized');
      return;
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(price !== undefined && { price }),
        ...(category && { category }),
        ...(condition && { condition }),
        ...(images && { images }),
        ...(location !== undefined && { location }),
        ...(isSold !== undefined && { isSold }),
      },
      include: {
        seller: {
          select: { id: true, name: true, avatar: true, college: true },
        },
      },
    });

    res.json(product);
  } catch (error) {
    const apiError = toApiError(error, 'Failed to update product');
    sendApiError(res, apiError.statusCode, apiError.code, apiError.message, apiError.details);
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing || (existing.sellerId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      sendApiError(res, 403, 'NOT_AUTHORIZED', 'Not authorized');
      return;
    }

    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted' });
  } catch {
    sendApiError(res, 500, 'PRODUCT_DELETE_FAILED', 'Failed to delete product');
  }
};

export const toggleWishlist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.wishlist.findUnique({
      where: { userId_productId: { userId: req.user!.id, productId: id } },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      res.json({ message: 'Removed from wishlist', wishlisted: false });
    } else {
      await prisma.wishlist.create({
        data: { userId: req.user!.id, productId: id },
      });
      res.json({ message: 'Added to wishlist', wishlisted: true });
    }
  } catch {
    sendApiError(res, 500, 'WISHLIST_TOGGLE_FAILED', 'Failed to toggle wishlist');
  }
};

export const getWishlist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const wishlisted = await prisma.wishlist.findMany({
      where: { userId: req.user!.id },
      include: {
        product: {
          include: {
            seller: {
              select: { id: true, name: true, avatar: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(wishlisted.map(w => w.product));
  } catch {
    sendApiError(res, 500, 'WISHLIST_FETCH_FAILED', 'Failed to fetch wishlist');
  }
};

export const getMyProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await prisma.product.findMany({
      where: { sellerId: req.user!.id },
      include: {
        _count: { select: { wishlists: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(products);
  } catch {
    sendApiError(res, 500, 'MY_PRODUCTS_FETCH_FAILED', 'Failed to fetch your products');
  }
};
