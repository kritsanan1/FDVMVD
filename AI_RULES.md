# AI Rules and Technical Guidelines for Food Delivery Multi-Vendor System

This document provides a concise overview of the project's technology stack and establishes clear rules for library usage, ensuring consistency, maintainability, and adherence to best practices.

## 1. Tech Stack Overview

The Food Delivery Multi-Vendor System is built with a modern, scalable technology stack:

*   **Frontend**: A responsive web application developed with **React 18+** and **TypeScript**, leveraging **React Router DOM** for navigation.
*   **Styling & UI**: **Tailwind CSS** for utility-first styling, complemented by **shadcn/ui** for accessible and customizable UI components, and **lucide-react** for icons.
*   **State Management (Frontend)**: **Redux Toolkit** for global application state management, and **React Query** for efficient server state management and data fetching.
*   **Form Handling (Frontend)**: **React Hook Form** combined with **Yup** for robust form validation.
*   **Notifications (Frontend)**: **react-hot-toast** for user feedback and notifications.
*   **Backend**: A **Node.js 18+** application using **Express.js** and **TypeScript**, following a microservices architecture.
*   **Database**: **PostgreSQL 14+** as the primary relational database, with **Knex.js** for database interactions and migrations.
*   **Caching & Real-time**: **Redis 6+** for caching and session management, and **Socket.IO** for real-time communication (e.g., order updates).
*   **Authentication**: **JWT** (JSON Web Tokens) for secure authentication, with **bcryptjs** for password hashing.
*   **API Communication**: **Axios** for HTTP requests on the frontend.
*   **Infrastructure**: **Docker** and **Kubernetes** for containerization and orchestration, ensuring scalability and easy deployment.

## 2. Library Usage Rules

To maintain consistency and leverage the strengths of each library, adhere to the following guidelines:

### Frontend (React)

*   **UI Framework**:
    *   Always use **Tailwind CSS** for all styling. Prioritize utility classes over custom CSS.
    *   Utilize **shadcn/ui** components for common UI elements (e.g., buttons, inputs, cards). **Do not modify shadcn/ui component files directly.** If a customization is needed that cannot be achieved via props or Tailwind classes, create a new component that wraps or extends the shadcn/ui component.
*   **Icons**: Use **lucide-react** for all icons throughout the application.
*   **Routing**: Use **React Router DOM** for all client-side navigation and route management.
*   **Global State Management**: Use **Redux Toolkit** for managing global application state that needs to be shared across many components or persist across routes.
*   **Server State Management / Data Fetching**: Use **React Query** for fetching, caching, synchronizing, and updating server data. This is the primary method for interacting with the backend API.
*   **Form Handling**: Use **React Hook Form** for managing form state and submissions. Pair it with **Yup** for schema-based form validation.
*   **Notifications**: Use **react-hot-toast** for displaying all types of user notifications (success, error, loading, etc.).
*   **API Calls**: Use **Axios** for making HTTP requests to the backend API. Configure interceptors for authentication and error handling.

### Backend (Node.js/Express)

*   **Web Framework**: Use **Express.js** for building all RESTful API endpoints.
*   **Database Interaction**: Use **Knex.js** as the SQL query builder for all interactions with PostgreSQL, including database migrations and seeding.
*   **Authentication**: Use **jsonwebtoken** for generating and verifying JWTs. Use **bcryptjs** for securely hashing and comparing user passwords.
*   **Input Validation**: Use **Joi** for validating incoming request bodies and query parameters.
*   **Caching**: Use the official **redis** client library for all caching and session management operations.
*   **Logging**: Use **Winston** for structured logging across all backend services.
*   **Real-time Communication**: Use **Socket.IO** for implementing WebSocket-based real-time features.
*   **Payments**: Use the official **Stripe** Node.js library for all payment processing functionalities.
*   **Emails**: Use **Nodemailer** for sending transactional emails (e.g., password resets, email verification).
*   **File Uploads**: Use **Multer** for handling `multipart/form-data` when dealing with file uploads.
*   **Unique Identifiers**: Use the **uuid** library for generating universally unique identifiers.

### General Guidelines

*   **Language**: All new code must be written in **TypeScript** to ensure type safety and improve code quality.
*   **Code Quality**: Adhere strictly to the project's **ESLint** and **Prettier** configurations for consistent code style and formatting.
*   **Component Structure**: Create small, focused components and hooks. Each new component or hook should reside in its own dedicated file (e.g., `src/components/MyComponent.tsx`, `src/hooks/useMyHook.ts`). Aim for components that are 100 lines of code or less.
*   **Error Handling**: Do **NOT** use `try/catch` blocks for API calls or service logic unless explicitly requested for specific, localized error recovery. Errors should generally be allowed to bubble up for centralized handling (e.g., by React Query's error boundaries or global Express error middleware).
*   **Responsiveness**: All UI components and pages must be designed to be fully responsive across various screen sizes.
*   **No Partial Implementations**: All features implemented must be fully functional and complete. Avoid placeholders or "TODO" comments for core functionality.