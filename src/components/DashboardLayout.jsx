import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  LayoutDashboard, 
  BarChart3, 
  Users, 
  Settings, 
  Brain,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Menu,
  X,
  LogOut,
  Bell,
  Search,
  User,
  Target,
  ChevronRight,
  Home,
  Zap,
  PieChart,
  Activity,
  Layers,
  Sun,
  Moon,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const searchRef = useRef(null);
  const userDropdownRef = useRef(null);
  const notificationDropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userProfile, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(event.target)) {
        setNotificationDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Onboarding redirect logic
  useEffect(() => {
    if (user && userProfile && userProfile.onboarding_completed === false) {
      navigate('/onboarding');
    }
  }, [user, userProfile, navigate]);

  const navigation = {
    main: [
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        description: 'Overview and key metrics'
      }
    ],
    analytics: [
      {
        name: 'Analytics Hub',
        href: '/analytics',
        icon: BarChart3,
        description: 'Revenue and performance analytics'
      },
      {
        name: 'Revenue Forecast',
        href: '/revenue-forecast',
        icon: TrendingUp,
        description: 'Predictive revenue analytics'
      },
      {
        name: 'Customer Insights',
        href: '/customer-segmentation',
        icon: Users,
        description: 'Customer insights and segmentation'
      }
    ],
    ai: [
      {
        name: 'AI Insights',
        href: '/ai-insights',
        icon: Brain,
        description: 'AI-powered business insights',
        badge: 'New',
        badgeColor: 'bg-emerald-100 text-emerald-700'
      },
      {
        name: 'Recommendations',
        href: '/recommendation-tracker',
        icon: Target,
        description: 'Track AI recommendations'
      }
    ],
    tools: [
      {
        name: 'Integrations',
        href: '/integrations',
        icon: Layers,
        description: 'Connect your data sources'
      },
      {
        name: 'Reports & Export',
        href: '/reports',
        icon: Activity,
        description: 'Generate and export reports'
      }
    ],
    account: [
      {
        name: 'Settings',
        href: '/settings',
        icon: Settings,
        description: 'Account and app settings'
      },
      {
        name: 'Billing & Subscription',
        href: '/billing',
        icon: DollarSign,
        description: 'Manage your subscription'
      }
    ]
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isCurrentPath = (path) => {
    return location.pathname === path;
  };

  // Search functionality
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    // Flatten all navigation items for searching
    const allItems = [
      ...navigation.main,
      ...navigation.analytics,
      ...navigation.ai,
      ...navigation.tools,
      ...navigation.account
    ];

    const results = allItems.filter(item =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase())
    );

    setSearchResults(results);
    setShowSearchResults(true);
  };

  const handleSearchItemClick = (item) => {
    navigate(item.href);
    setSearchQuery('');
    setShowSearchResults(false);
    setSidebarOpen(false);
  };

  const renderNavigationSection = (title, items) => (
    <div className="mb-8">
      <h3 className="px-4 text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-4 select-none">
        {title}
      </h3>
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const current = isCurrentPath(item.href);
          
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center px-4 py-3 text-sm font-medium rounded-xl mx-2 transition-all duration-200 ease-in-out ${
                current
                  ? 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-700 dark:text-blue-300 shadow-sm border border-blue-100 dark:border-blue-800'
                  : 'text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {current && (
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-r-full" />
              )}
              <Icon className={`mr-3 h-5 w-5 transition-colors ${
                current ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-gray-500 group-hover:text-slate-600 dark:group-hover:text-gray-300'
              }`} />
              <span className="flex-1 truncate">{item.name}</span>
              {item.badge && (
                <Badge 
                  className={`ml-2 text-xs px-2 py-0.5 font-medium ${
                    item.badgeColor || 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  {item.badge}
                </Badge>
              )}
              {current && (
                <ChevronRight className="ml-2 h-4 w-4 text-blue-500 dark:text-blue-400" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" />
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-800 shadow-xl border-r border-slate-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex-shrink-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-gray-700 bg-gradient-to-r from-slate-50 to-white dark:from-gray-800 dark:to-gray-800">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div className="ml-3">
                <span className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
                  IBIAS
                </span>
                <div className="text-xs text-slate-500 dark:text-gray-400 font-medium">Business Intelligence</div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden hover:bg-slate-100 rounded-lg"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Search Bar */}
          <div className="px-4 py-6 border-b border-slate-100 dark:border-gray-700" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search pages and features..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-600 transition-all duration-200 text-sm placeholder-slate-400 dark:placeholder-gray-400 text-slate-900 dark:text-white"
              />
            </div>
            
            {/* Search Results */}
            {showSearchResults && (
              <div className="absolute left-4 right-4 mt-2 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="py-2">
                    {searchResults.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.name}
                          onClick={() => handleSearchItemClick(item)}
                          className="w-full flex items-center px-4 py-3 text-sm text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
                        >
                          <Icon className="mr-3 h-4 w-4 text-slate-400 dark:text-gray-500" />
                          <div className="flex-1 text-left">
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-slate-500 dark:text-gray-400">{item.description}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-4 py-3 text-sm text-slate-500 dark:text-gray-400">
                    No results found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            {renderNavigationSection('OVERVIEW', navigation.main)}
            {renderNavigationSection('ANALYTICS', navigation.analytics)}
            {renderNavigationSection('AI & INTELLIGENCE', navigation.ai)}
            {renderNavigationSection('TOOLS', navigation.tools)}
            {renderNavigationSection('ACCOUNT', navigation.account)}
          </nav>


        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen lg:pl-0">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-sm border-b border-slate-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden hover:bg-slate-100 dark:hover:bg-gray-700 rounded-lg"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              
              {/* Quick stats - moved to left */}
              <div className="hidden lg:flex items-center space-x-4 text-sm">
                <div className="flex items-center bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  <DollarSign className="h-4 w-4 mr-2 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">$12.4K</span>
                  <span className="text-emerald-600 dark:text-emerald-400 ml-1">today</span>
                </div>
                <div className="flex items-center bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-800">
                  <Users className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                  <span className="font-semibold text-blue-700 dark:text-blue-300">1,247</span>
                  <span className="text-blue-600 dark:text-blue-400 ml-1">active</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">

              {/* Theme toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleDarkMode}
                className="hover:bg-slate-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun className="h-5 w-5 text-white" /> : <Moon className="h-5 w-5" />}
              </Button>

              {/* Notifications */}
              <div className="relative" ref={notificationDropdownRef}>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="relative hover:bg-slate-100 dark:hover:bg-gray-700 rounded-lg"
                  onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
                >
                  <Bell className={`h-5 w-5 ${darkMode ? 'text-white' : ''}`} />
                  <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse"></span>
                </Button>

                {/* Notification dropdown */}
                {notificationDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-slate-100 dark:border-gray-700">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h3>
                    </div>
                    <div className="py-2">
                      <div className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">New customer insights available</p>
                            <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Your weekly analytics report is ready for review</p>
                            <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">2 minutes ago</p>
                          </div>
                        </div>
                      </div>
                      <div className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">Revenue milestone reached</p>
                            <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">Congratulations! You've reached $12.4K today</p>
                            <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">1 hour ago</p>
                          </div>
                        </div>
                      </div>
                      <div className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors">
                        <div className="flex items-start">
                          <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">AI recommendation update</p>
                            <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">New product recommendations based on customer behavior</p>
                            <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">3 hours ago</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 border-t border-slate-100 dark:border-gray-700">
                      <button className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                        View all notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User dropdown */}
              <div className="relative" ref={userDropdownRef}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center border border-blue-200 dark:border-blue-800">
                    <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {user?.email?.split('@')[0] || 'User'}
                    </p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-400 dark:text-gray-500" />
                </Button>

                {/* User dropdown menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl shadow-lg z-50">
                    <div className="p-4 border-b border-slate-100 dark:border-gray-700">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center border border-blue-200 dark:border-blue-800">
                          <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="ml-3 flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {user?.email?.split('@')[0] || 'User'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-gray-400 truncate">
                            {user?.email || 'user@example.com'}
                          </p>
                          <div className="flex items-center mt-1">
                            <div className="w-2 h-2 bg-emerald-400 rounded-full mr-2"></div>
                            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Premium Plan</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="py-2">
                      <Link
                        to="/settings"
                        className="flex items-center px-4 py-2 text-sm text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <Settings className="h-4 w-4 mr-3 text-slate-400 dark:text-gray-500" />
                        Settings
                      </Link>
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          handleSignOut();
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 min-h-0">
          <div className="h-full px-4 sm:px-6 lg:px-8 py-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;