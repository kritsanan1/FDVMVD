"use client";

import React from 'react';
import { Header } from '../../components/common/Header';

const AdminDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-4 text-lg text-gray-600">Welcome, admin! Manage users, vendors, and system settings.</p>
          {/* Add admin-specific content here */}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;