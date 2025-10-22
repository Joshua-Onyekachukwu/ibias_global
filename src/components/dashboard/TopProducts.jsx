import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Package, DollarSign, ShoppingCart, Star } from 'lucide-react';

const TopProducts = () => {
  const [sortBy, setSortBy] = useState('revenue');

  const productData = [
    {
      id: 1,
      name: 'Wireless Headphones Pro',
      category: 'Electronics',
      sales: 1250,
      revenue: 156250,
      units: 1250,
      rating: 4.8,
      growth: 15.2,
      image: '🎧'
    },
    {
      id: 2,
      name: 'Smart Fitness Watch',
      category: 'Wearables',
      sales: 980,
      revenue: 147000,
      units: 980,
      rating: 4.6,
      growth: 23.1,
      image: '⌚'
    },
    {
      id: 3,
      name: 'Premium Coffee Beans',
      category: 'Food & Beverage',
      sales: 2100,
      revenue: 84000,
      units: 2100,
      rating: 4.9,
      growth: 8.7,
      image: '☕'
    },
    {
      id: 4,
      name: 'Ergonomic Office Chair',
      category: 'Furniture',
      sales: 320,
      revenue: 96000,
      units: 320,
      rating: 4.7,
      growth: -2.3,
      image: '🪑'
    },
    {
      id: 5,
      name: 'Organic Skincare Set',
      category: 'Beauty',
      sales: 850,
      revenue: 63750,
      units: 850,
      rating: 4.5,
      growth: 31.4,
      image: '🧴'
    }
  ];

  const sortedData = [...productData].sort((a, b) => {
    switch (sortBy) {
      case 'revenue':
        return b.revenue - a.revenue;
      case 'units':
        return b.units - a.units;
      case 'growth':
        return b.growth - a.growth;
      case 'rating':
        return b.rating - a.rating;
      default:
        return b.revenue - a.revenue;
    }
  });

  const chartData = sortedData.slice(0, 5).map(product => ({
    name: product.name.split(' ').slice(0, 2).join(' '),
    revenue: product.revenue,
    units: product.units,
    growth: product.growth
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-2 rounded-lg mr-3">
            <Package className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Top Products
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Best performing products by performance metrics
            </p>
          </div>
        </div>
        
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        >
          <option value="revenue">Revenue</option>
          <option value="units">Units Sold</option>
          <option value="growth">Growth Rate</option>
          <option value="rating">Rating</option>
        </select>
      </div>

      {/* Chart */}
      <div className="h-64 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis 
              dataKey="name" 
              stroke="#6B7280"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              stroke="#6B7280"
              fontSize={12}
              tickFormatter={(value) => sortBy === 'revenue' ? `$${value / 1000}k` : value}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB'
              }}
              formatter={(value, name) => [
                sortBy === 'revenue' ? `$${value.toLocaleString()}` : value,
                name === 'revenue' ? 'Revenue' : name === 'units' ? 'Units' : 'Growth %'
              ]}
            />
            <Bar 
              dataKey={sortBy === 'growth' ? 'growth' : sortBy} 
              fill="#F97316" 
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Product List */}
      <div className="space-y-3">
        {sortedData.slice(0, 5).map((product, index) => (
          <div 
            key={product.id}
            className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="text-2xl">{product.image}</div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {product.name}
                </h4>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>{product.category}</span>
                  <span>•</span>
                  <div className="flex items-center">
                    <Star className="h-3 w-3 text-yellow-500 mr-1" />
                    {product.rating}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="font-semibold text-gray-900 dark:text-white">
                {sortBy === 'revenue' && `$${product.revenue.toLocaleString()}`}
                {sortBy === 'units' && `${product.units.toLocaleString()} units`}
                {sortBy === 'growth' && `${product.growth > 0 ? '+' : ''}${product.growth}%`}
                {sortBy === 'rating' && `${product.rating} ⭐`}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {sortBy !== 'growth' && (
                  <span className={`${product.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.growth > 0 ? '+' : ''}{product.growth}% growth
                  </span>
                )}
                {sortBy === 'growth' && `${product.units} units sold`}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              ${sortedData.reduce((sum, product) => sum + product.revenue, 0).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Total Revenue</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {sortedData.reduce((sum, product) => sum + product.units, 0).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Units Sold</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {(sortedData.reduce((sum, product) => sum + product.rating, 0) / sortedData.length).toFixed(1)}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Avg Rating</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopProducts;