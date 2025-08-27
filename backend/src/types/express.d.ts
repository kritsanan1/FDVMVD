import { JWTPayload } from './index'; // Assuming JWTPayload is in index.ts

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}