import React, { useState, useEffect } from 'react';
import { Activity, Zap, TrendingUp, Users, DollarSign, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RealTimeDataFeed = () => {
  const [events, setEvents] = useState([]);
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    // Simulate real-time data feed
    const interval = setInterval(() => {
      const newEvent = generateRandomEvent();
      setEvents(prev => [newEvent, ...prev.slice(0, 9)]); // Keep last 10 events
    }, 3000 + Math.random() * 5000); // Random interval between 3-8 seconds

    return () => clearInterval(interval);
  }, []);

  const generateRandomEvent = () => {
    const eventTypes = [
      {
        type: 'sale',
        icon: DollarSign,
        color: 'green',
        messages: [
          'New order: $234.99 from Sarah J.',
          'Payment received: $1,299.00',
          'Subscription renewal: $49.99',
          'Large order: $2,499.99 from Enterprise Corp'
        ]
      },
      {
        type: 'user',
        icon: Users,
        color: 'blue',
        messages: [
          'New user registration from New York',
          'User upgraded to Pro plan',
          'Trial user converted to paid',
          'New enterprise signup'
        ]
      },
      {
        type: 'traffic',
        icon: TrendingUp,
        color: 'purple',
        messages: [
          'Traffic spike: +45% in last hour',
          'High conversion rate detected: 8.2%',
          'Page views increased by 23%',
          'Mobile traffic surge detected'
        ]
      },
      {
        type: 'alert',
        icon: AlertCircle,
        color: 'red',
        messages: [
          'Low inventory: Wireless Headphones',
          'Server response time increased',
          'High bounce rate on checkout page',
          'Payment gateway latency detected'
        ]
      }
    ];

    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const message = eventType.messages[Math.floor(Math.random() * eventType.messages.length)];

    return {
      id: Date.now() + Math.random(),
      type: eventType.type,
      icon: eventType.icon,
      color: eventType.color,
      message,
      timestamp: new Date(),
      value: Math.floor(Math.random() * 1000) + 100
    };
  };

  const getColorClasses = (color) => {
    const colors = {
      green: 'text-green-600 bg-green-100 dark:bg-green-900/20',
      blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
      purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20',
      red: 'text-red-600 bg-red-100 dark:bg-red-900/20'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-green-600 to-blue-600 p-2 rounded-lg mr-3">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Live Activity Feed
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Real-time business events
            </p>
          </div>
        </div>
        
        <div className="flex items-center">
          <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {isConnected ? 'Live' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className={`p-2 rounded-lg ${getColorClasses(event.color)} flex-shrink-0`}>
                <event.icon className="h-4 w-4" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white font-medium">
                  {event.message}
                </p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {event.timestamp.toLocaleTimeString()}
                  </span>
                  {event.type === 'sale' && (
                    <span className="text-xs font-medium text-green-600 dark:text-green-400">
                      +${event.value}
                    </span>
                  )}
                  {event.type === 'traffic' && (
                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                      +{event.value} views
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {events.length === 0 && (
          <div className="text-center py-8">
            <Activity className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Waiting for live events...
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {events.filter(e => e.type === 'sale').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Sales Today</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {events.filter(e => e.type === 'user').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">New Users</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {events.filter(e => e.type === 'alert').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Alerts</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeDataFeed;