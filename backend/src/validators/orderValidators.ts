
import Joi from 'joi';

export const createOrderSchema = Joi.object({
  vendorId: Joi.string().uuid().required(),
  items: Joi.array().items(
    Joi.object({
      menuItemId: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).max(20).required(),
      specialInstructions: Joi.string().max(500).optional()
    })
  ).min(1).max(50).required(),
  deliveryAddress: Joi.object({
    street: Joi.string().min(5).max(255).required(),
    city: Joi.string().min(2).max(100).required(),
    state: Joi.string().min(2).max(100).required(),
    postalCode: Joi.string().min(3).max(20).required(),
    country: Joi.string().min(2).max(100).required(),
    latitude: Joi.number().optional(),
    longitude: Joi.number().optional()
  }).required(),
  paymentMethod: Joi.string().valid(
    'credit_card',
    'debit_card',
    'paypal',
    'digital_wallet',
    'cash_on_delivery'
  ).required()
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid(
    'pending',
    'confirmed',
    'preparing',
    'ready_for_pickup',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'refunded'
  ).required()
});

export const assignDeliveryPersonSchema = Joi.object({
  deliveryPersonId: Joi.string().uuid().required()
});

export const getOrdersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string().valid(
    'pending',
    'confirmed',
    'preparing',
    'ready_for_pickup',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'refunded'
  ).optional(),
  vendorId: Joi.string().uuid().optional(),
  customerId: Joi.string().uuid().optional(),
  dateFrom: Joi.date().optional(),
  dateTo: Joi.date().optional()
});
