import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ApiResponse } from '../types';

export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      
      const response: ApiResponse = {
        success: false,
        error: 'Validation failed',
        data: errorMessages
      };
      
      res.status(400).json(response);
      return;
    }
    
    next();
  };
};