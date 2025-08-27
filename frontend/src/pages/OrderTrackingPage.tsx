"use client";

import React from 'react';
import { useParams } from 'react-router-dom';
import { Header } from '../components/common/Header';

const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900">Order Tracking</h1>
          <p className="mt-4 text-lg text-gray-600">Tracking order: <span className="font-mono text-orange-600">{orderId}</span></p>
          {/* Add real-time order tracking UI here */}
        </div>
      </main>
    </div>
  );
};

export default OrderTrackingPage;