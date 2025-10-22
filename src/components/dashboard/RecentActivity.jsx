import React from 'react';
import { Clock, User, ShoppingCart, TrendingUp, AlertCircle } from 'lucide-react';

const RecentActivity = () => {
  const activities = [
    {
      id: 1,
      type: 'sale',
      icon: ShoppingCart,
      title: 'New order received',
      description: 'Order #12847 from Sarah Johnson - $234.99',
      timestamp: '2 minutes ago',
      color: 'green'
    },
    {
      id: 2,
      type: 'user',
      icon: User,
      title: 'New customer registered',
      description: 'Michael Chen signed up for Pro plan',
      timestamp: '15 minutes ago',
      color: 'blue'
    },
    {
      id: 3,
      type: 'alert',
      icon: AlertCircle,
      title: 'Low inventory alert',
      description: 'Product "Wireless Headphones" has only 5 units left',
      timestamp: '1 hour ago',
      color: 'red'
    },
    {
      id: 4,
      type: 'analytics',
      icon: TrendingUp,
      title: 'Traffic spike detected',
      description: 'Website traffic increased by 45% in the last hour',
      timestamp: '2 hours ago',
      color: 'purple'
    },
    {
      id: 5,
      type: 'sale',
      icon: ShoppingCart,
      title: 'Bulk order processed',
      description: 'Enterprise client order #12846 - $2,499.99',
      timestamp: '3 hours ago',
      color: 'green'
    }
  ];

  const iconColors = {
    green: 'text-green-600 bg-green-100 dark:bg-green-900/20',
    blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
    red: 'text-red-600 bg-red-100 dark:bg-red-900/20',
    purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Clock className="h-5 w-5 text-gray-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Activity
          </h3>
        </div>
        <button className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
          View All
        </button>
      </div>
      
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-4">
            <div className={`p-2 rounded-lg ${iconColors[activity.color]}`}>
              <activity.icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  {activity.title}
                </h4>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {activity.timestamp}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {activity.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;