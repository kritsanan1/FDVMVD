
import Joi from 'joi';

export const createVendorSchema = Joi.object({
  business_name: Joi.string().min(2).max(255).required(),
  business_type: Joi.string().valid(
    'restaurant', 
    'fast_food', 
    'cafe', 
    'bakery', 
    'grocery', 
    'pharmacy', 
    'convenience'
  ).required(),
  description: Joi.string().max(1000).optional(),
  address: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    postal_code: Joi.string().required(),
    country: Joi.string().required(),
    latitude: Joi.number().optional(),
    longitude: Joi.number().optional()
  }).required(),
  phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).required(),
  email: Joi.string().email().required(),
  website: Joi.string().uri().optional(),
  operating_hours: Joi.object().pattern(
    Joi.string().valid('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
    Joi.object({
      open: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      close: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      is_closed: Joi.boolean().default(false)
    })
  ).optional(),
  delivery_radius: Joi.number().min(1).max(50).default(10),
  minimum_order_amount: Joi.number().min(0).default(0),
  delivery_fee: Joi.number().min(0).default(2.99)
});

export const createMenuItemSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(1000).optional(),
  price: Joi.number().min(0).precision(2).required(),
  category: Joi.string().max(100).optional(),
  is_available: Joi.boolean().default(true),
  preparation_time: Joi.number().min(1).max(180).optional(), // 1 to 180 minutes
  nutritional_info: Joi.object({
    calories: Joi.number().min(0).optional(),
    protein: Joi.number().min(0).optional(),
    carbs: Joi.number().min(0).optional(),
    fat: Joi.number().min(0).optional(),
    allergens: Joi.array().items(Joi.string()).optional()
  }).optional()
});

export const updateMenuItemSchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  description: Joi.string().max(1000).optional().allow(''),
  price: Joi.number().min(0).precision(2).optional(),
  category: Joi.string().max(100).optional().allow(''),
  is_available: Joi.boolean().optional(),
  preparation_time: Joi.number().min(1).max(180).optional(),
  nutritional_info: Joi.object({
    calories: Joi.number().min(0).optional(),
    protein: Joi.number().min(0).optional(),
    carbs: Joi.number().min(0).optional(),
    fat: Joi.number().min(0).optional(),
    allergens: Joi.array().items(Joi.string()).optional()
  }).optional()
});

export const updateMenuItemAvailabilitySchema = Joi.object({
  isAvailable: Joi.boolean().required()
});

export const updateVendorSchema = Joi.object({
  business_name: Joi.string().min(2).max(255).optional(),
  business_type: Joi.string().valid(
    'restaurant', 
    'fast_food', 
    'cafe', 
    'bakery', 
    'grocery', 
    'pharmacy', 
    'convenience'
  ).optional(),
  description: Joi.string().max(1000).optional(),
  address: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    postal_code: Joi.string().required(),
    country: Joi.string().required(),
    latitude: Joi.number().optional(),
    longitude: Joi.number().optional()
  }).optional(),
  phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).optional(),
  email: Joi.string().email().optional(),
  website: Joi.string().uri().optional(),
  operating_hours: Joi.object().pattern(
    Joi.string().valid('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
    Joi.object({
      open: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      close: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      is_closed: Joi.boolean().default(false)
    })
  ).optional(),
  delivery_radius: Joi.number().min(1).max(50).optional(),
  minimum_order_amount: Joi.number().min(0).optional(),
  delivery_fee: Joi.number().min(0).optional()
});

export const createMenuItemSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  description: Joi.string().max(1000).optional(),
  price: Joi.number().positive().precision(2).required(),
  category: Joi.string().max(100).required(),
  is_available: Joi.boolean().default(true),
  preparation_time: Joi.number().integer().min(1).max(120).optional(),
  nutritional_info: Joi.object({
    calories: Joi.number().optional(),
    protein: Joi.number().optional(),
    carbs: Joi.number().optional(),
    fat: Joi.number().optional(),
    fiber: Joi.number().optional(),
    allergens: Joi.array().items(Joi.string()).optional()
  }).optional(),
  image_url: Joi.string().uri().optional()
});
