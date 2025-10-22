import React, { useState, useEffect } from 'react';
import { Activity, Zap, TrendingUp, Users, DollarSign, AlertCircle, Eye, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import { useDashboard } from '../../context/DashboardContext';

// Move iconMap outside component to ensure stable reference
const iconMap = {
  DollarSign,
  Users,
  TrendingUp,
  AlertCircle,
  Zap,
  Activity // Add Activity as fallback
};

const LiveActivityFeed = ({ realtimeActivities = [] }) => {
  const { liveData } = useDashboard();
  const [events, setEvents] = useState([]);
  const [isConnected, setIsConnected] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    // Load saved events from localStorage
    const savedEvents = localStorage.getItem('liveActivityEvents');
    if (savedEvents) {
      try {
        const parsedEvents = JSON.parse(savedEvents).map(event => ({
          ...event,
          timestamp: new Date(event.timestamp), // Convert string back to Date object
          icon: iconMap[event.iconName] || Activity // Add fallback to Activity icon
        }));
        setEvents(parsedEvents);
      } catch (e) {
        console.error('Error parsing saved events:', e);
      }
    }

    // Generate initial events if none exist
    if (!savedEvents || JSON.parse(savedEvents).length === 0) {
      const initialEvents = Array.from({ length: 5 }, () => generateRandomEvent(liveData));
      setEvents(initialEvents);
      saveEventsToStorage(initialEvents);
    }

    // Set up interval for new events
    const interval = setInterval(() => {
      const newEvent = generateRandomEvent(liveData);
      setEvents(prev => {
        const updated = [newEvent, ...prev.slice(0, 9)]; // Keep last 10 events
        saveEventsToStorage(updated);
        return updated;
      });
    }, 8000 + Math.random() * 7000); // Random interval between 8-15 seconds

    // Refresh timer
    const refreshTimer = setInterval(() => {
      setLastRefresh(new Date());
    }, 60000); // Update every minute

    return () => {
      clearInterval(interval);
      clearInterval(refreshTimer);
    };
  }, [liveData]);

  // Handle real-time activities
  useEffect(() => {
    if (realtimeActivities.length > 0) {
      const newActivities = realtimeActivities.map(activity => ({
        id: activity.id || Date.now() + Math.random(),
        type: activity.type || 'activity',
        iconName: activity.iconName || 'Activity',
        icon: iconMap[activity.iconName] || Activity,
        color: activity.color || 'blue',
        message: activity.message || activity.description || 'New activity',
        timestamp: new Date(activity.timestamp || activity.created_at || Date.now()),
        value: activity.value || 0,
        location: activity.location || 'Unknown',
        isRealtime: true
      }));

      setEvents(prev => {
        // Add new real-time activities to the top
        const updated = [...newActivities, ...prev.slice(0, 10 - newActivities.length)];
        saveEventsToStorage(updated);
        return updated;
      });
      
      setLastRefresh(new Date());
    }
  }, [realtimeActivities]);

  const saveEventsToStorage = (events) => {
    // Convert events to serializable format by storing icon name instead of component
    const serializableEvents = events.map(event => ({
      ...event,
      iconName: event.iconName, // Keep the icon name
      icon: undefined, // Remove the non-serializable icon component
      timestamp: event.timestamp.toISOString() // Convert Date to string for storage
    }));
    localStorage.setItem('liveActivityEvents', JSON.stringify(serializableEvents));
  };

  const generateRandomEvent = (liveData) => {
    const eventTypes = [
      {
        type: 'sale',
        iconName: 'DollarSign',
        icon: DollarSign,
        color: 'green',
        messages: [
          `New order: $${Math.round(liveData.avgOrderValue)} from Sarah J.`,
          `Payment received: $${Math.round(liveData.avgOrderValue * 1.5)}`,
          `Subscription renewal: $${Math.round(liveData.avgOrderValue / 2)}`,
          `Large order: $${Math.round(liveData.avgOrderValue * 3)} from Enterprise Corp`,
          `Recurring payment: $${Math.round(liveData.avgOrderValue * 0.8)}`,
          `Upgrade purchase: $${Math.round(liveData.avgOrderValue * 2)}`
        ]
      },
      {
        type: 'user',
        iconName: 'Users',
        icon: Users,
        color: 'blue',
        messages: [
          'New user registration from New York',
          'User upgraded to Pro plan',
          'Trial user converted to paid',
          'New enterprise signup',
          'User completed onboarding',
          'Profile updated by existing user'
        ]
      },
      {
        type: 'traffic',
        iconName: 'TrendingUp',
        icon: TrendingUp,
        color: 'purple',
        messages: [
          `Traffic spike: +${Math.round(liveData.conversionRate * 10)}% in last hour`,
          `High conversion rate detected: ${liveData.conversionRate.toFixed(1)}%`,
          `Page views increased by ${Math.round(liveData.conversionRate * 5)}%`,
          'Mobile traffic surge detected',
          'Social media referral spike',
          `Search traffic increased by ${Math.round(liveData.conversionRate * 3)}%`
        ]
      },
      {
        type: 'alert',
        iconName: 'AlertCircle',
        icon: AlertCircle,
        color: 'red',
        messages: [
          'Low inventory: Wireless Headphones',
          'Server response time increased',
          `High bounce rate on checkout page: ${Math.round(40 + Math.random() * 20)}%`,
          'Payment gateway latency detected',
          'API rate limit approaching',
          'Database connection timeout'
        ]
      },
      {
        type: 'engagement',
        iconName: 'Zap',
        icon: Zap,
        color: 'yellow',
        messages: [
          `Email campaign opened by ${Math.round(liveData.customers * 0.05)} users`,
          `Social media post got ${Math.round(liveData.customers * 0.02)} likes`,
          `Blog post shared ${Math.round(liveData.customers * 0.01)} times`,
          'Newsletter subscription increased',
          'Product review submitted',
          'Customer feedback received'
        ]
      }
    ];

    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const message = eventType.messages[Math.floor(Math.random() * eventType.messages.length)];

    return {
      id: Date.now() + Math.random(),
      type: eventType.type,
      iconName: eventType.iconName, // Store icon name for serialization
      icon: eventType.icon, // Keep icon component for rendering
      color: eventType.color,
      message,
      timestamp: new Date(),
      value: Math.floor(Math.random() * 1000) + 100,
      location: ['New York', 'California', 'Texas', 'Florida', 'London', 'Paris', 'Tokyo'][Math.floor(Math.random() * 7)]
    };
  };

  const getColorClasses = (color) => {
    const colors = {
      green: 'text-green-600 bg-green-100 dark:bg-green-900/20',
      blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
      purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20',
      red: 'text-red-600 bg-red-100 dark:bg-red-900/20',
      yellow: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
    };
    return colors[color] || colors.blue;
  };

  const handleViewActivity = (event) => {
    console.log('Viewing activity details:', event);
    // Here you could open a modal or navigate to a detailed view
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
              Real-time business events and updates
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {isConnected ? 'Live' : 'Disconnected'}
            </span>
          </div>
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <Clock className="h-3 w-3 mr-1" />
            {lastRefresh.toLocaleTimeString()}
          </div>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {events.map((event) => {
            const IconComponent = event.icon || Activity; // Add fallback to Activity
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="flex items-start space-x-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer group"
                onClick={() => handleViewActivity(event)}
              >
                <div className={`p-2 rounded-lg ${getColorClasses(event.color)} flex-shrink-0 relative`}>
                  {IconComponent && <IconComponent className="h-4 w-4" />}
                  {event.isRealtime && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse">
                      <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white font-medium">
                    {event.message}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {event.timestamp.toLocaleTimeString()}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {event.location}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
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
                      <Eye className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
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
        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {events.filter(e => e.type === 'sale').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Sales</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {events.filter(e => e.type === 'user').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Users</div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {events.filter(e => e.type === 'traffic').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Traffic</div>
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

LiveActivityFeed.propTypes = {
  realtimeActivities: PropTypes.array
};

export default LiveActivityFeed;