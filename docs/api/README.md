# Food Delivery API Documentation

## Overview

This is the REST API documentation for the Food Delivery Multi-Vendor System. The API follows RESTful principles and uses JSON for data exchange.

## Base URL

```
Production: https://api.fooddelivery.com/v1
Development: http://localhost:5000/api/v1
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this standard format:

```json
{
  "success": boolean,
  "data": object | array | null,
  "message": string,
  "error": string | null,
  "pagination": {
    "page": number,
    "limit": number,
    "total": number,
    "totalPages": number
  }
}
```

## Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- Authentication endpoints: 5 requests per 15 minutes per IP
- General API endpoints: 100 requests per 15 minutes per IP
- Order endpoints: 10 requests per minute per IP

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "role": "customer",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "customer",
      "status": "pending_verification"
    },
    "tokens": {
      "accessToken": "jwt-token",
      "refreshToken": "refresh-token"
    }
  }
}
```

#### POST /auth/login
Authenticate user and get access tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

#### POST /auth/refresh
Refresh access token using refresh token.

#### POST /auth/logout
Logout user and invalidate refresh token.

### Users

#### GET /users/profile
Get current user profile (requires authentication).

#### PUT /users/profile
Update user profile (requires authentication).

### Vendors

#### GET /vendors
Get list of vendors with pagination and filtering.

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `search` - Search by business name
- `category` - Filter by business type
- `rating` - Minimum rating filter

#### POST /vendors
Create new vendor (requires vendor role).

#### GET /vendors/:id
Get vendor details by ID.

#### GET /vendors/:id/menu
Get vendor menu items.

### Orders

#### POST /orders
Create new order (requires customer role).

**Request Body:**
```json
{
  "vendorId": "uuid",
  "items": [
    {
      "menuItemId": "uuid",
      "quantity": 2,
      "specialInstructions": "No onions"
    }
  ],
  "deliveryAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card"
}
```

#### GET /orders
Get user orders with pagination.

#### GET /orders/:id
Get order details by ID.

#### PUT /orders/:id/status
Update order status (requires appropriate permissions).

### Payments

#### POST /payments/process
Process payment for an order.

#### POST /payments/refund
Process refund for an order.

#### GET /payments/history
Get payment history.

## Webhooks

### Order Status Updates

When an order status changes, a webhook is sent to registered endpoints:

```json
{
  "event": "order.status_updated",
  "data": {
    "orderId": "uuid",
    "status": "confirmed",
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

## SDKs and Libraries

- JavaScript/Node.js: `@fooddelivery/api-client`
- Python: `fooddelivery-python`
- PHP: `fooddelivery/php-sdk`

## Support

For API support, contact: api-support@fooddelivery.com