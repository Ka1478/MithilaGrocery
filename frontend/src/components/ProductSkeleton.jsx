import React from 'react';

const ProductSkeleton = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-pulse">
    <div className="h-36 bg-gray-200 dark:bg-gray-700" />
    <div className="p-3 space-y-2">
      <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
      <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
      <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
      <div className="flex justify-between items-center mt-3">
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-xl w-16" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <ProductSkeleton key={i} />
    ))}
  </div>
);

export default ProductSkeleton;
