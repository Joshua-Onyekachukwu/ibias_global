import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SalesForecast = () => {
  const data = [
    { month: 'Jan', actual: 45000, forecast: null },
    { month: 'Feb', actual: 52000, forecast: null },
    { month: 'Mar', actual: 48000, forecast: null },
    { month: 'Apr', actual: 61000, forecast: null },
    { month: 'May', actual: 55000, forecast: null },
    { month: 'Jun', actual: 67000, forecast: null },
    { month: 'Jul', actual: 72000, forecast: null },
    { month: 'Aug', actual: 69000, forecast: null },
    { month: 'Sep', actual: 78000, forecast: null },
    { month: 'Oct', actual: 85000, forecast: null },
    { month: 'Nov', actual: 92000, forecast: null },
    { month: 'Dec', actual: 98000, forecast: 98000 },
    { month: 'Jan+1', actual: null, forecast: 105000 },
    { month: 'Feb+1', actual: null, forecast: 112000 },
    { month: 'Mar+1', actual: null, forecast: 108000 },
    { month: 'Apr+1', actual: null, forecast: 118000 },
    { month: 'May+1', actual: null, forecast: 125000 },
    { month: 'Jun+1', actual: null, forecast: 132000 }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Sales Forecast
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            AI-powered 6-month sales prediction
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Actual</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Forecast</span>
          </div>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis 
              dataKey="month" 
              stroke="#6B7280"
              fontSize={12}
            />
            <YAxis 
              stroke="#6B7280"
              fontSize={12}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB'
              }}
              formatter={(value) => value ? [`$${value.toLocaleString()}`, ''] : []}
            />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="forecast"
              stroke="#8B5CF6"
              fill="#8B5CF6"
              fillOpacity={0.2}
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesForecast;