import { prisma } from './config/prisma';
import { AuthController } from './modules/auth/auth.controller';
import { AuthRepository } from './modules/auth/auth.repository';
import { AuthService } from './modules/auth/auth.service';
import { CategoryController } from './modules/category/category.controller';
import { CategoryRepository } from './modules/category/category.repository';
import { CategoryService } from './modules/category/category.service';
import { OrderController } from './modules/order/order.controller';
import { OrderRepository } from './modules/order/order.repository';
import { OrderService } from './modules/order/order.service';
import { PaymentController } from './modules/payment/payment.controller';
import { PaymentService } from './modules/payment/payment.service';
import { ProductController } from './modules/product/product.controller';
import { ProductRepository } from './modules/product/product.repository';
import { ProductService } from './modules/product/product.service';
import { ReturnController } from './modules/return/return.controller';
import { ReturnRepository } from './modules/return/return.repository';
import { ReturnService } from './modules/return/return.service';

/**
 * Composition root. Wires repositories -> services -> controllers around a
 * single Prisma client, keeping concrete dependencies out of the layers.
 */
const productController = new ProductController(new ProductService(new ProductRepository(prisma)));
const categoryController = new CategoryController(new CategoryService(new CategoryRepository(prisma)));
const authController = new AuthController(new AuthService(new AuthRepository(prisma)));
const orderController = new OrderController(new OrderService(new OrderRepository(prisma)));
const paymentController = new PaymentController(new PaymentService());
const returnController = new ReturnController(new ReturnService(new ReturnRepository(prisma)));

export const controllers = {
  productController,
  categoryController,
  authController,
  orderController,
  paymentController,
  returnController,
};
export type Controllers = typeof controllers;
