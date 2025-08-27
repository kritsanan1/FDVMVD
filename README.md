# Food Delivery Multi-Vendor System

A comprehensive food delivery platform supporting multiple vendors, customers, and delivery personnel.

## Project Structure

```
food-delivery-system/
├── backend/                    # Node.js/Express backend API
├── frontend/                   # React web application
├── mobile/                     # React Native mobile app
├── database/                   # Database migrations and schemas
├── infrastructure/             # DevOps and deployment configs
├── docs/                       # Documentation
└── shared/                     # Shared utilities and types
```

## Quick Start

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Mobile
```bash
cd mobile
npm install
npx react-native run-ios # or run-android
```

## Architecture

This system follows a microservices architecture with:
- RESTful API backend
- React web frontend
- React Native mobile apps
- PostgreSQL database
- Redis caching
- Docker containerization

## Features

- Multi-vendor restaurant management
- Real-time order tracking
- Payment processing
- User authentication & authorization
- Admin dashboard
- Mobile applications for customers and delivery personnel

## Documentation

See the `/docs` folder for detailed documentation including:
- API documentation
- Deployment guides
- Development setup
- Architecture overview