import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Moon, Sun, Menu, X, BarChart3 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ isTransparent = false }) => {
  const { darkMode, toggleDarkMode } = useTheme();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  const navBg = isTransparent && !scrolled 
    ? 'bg-transparent' 
    : 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200/20 dark:border-gray-700/20 shadow-lg';

  const textColor = isTransparent && !scrolled 
    ? 'text-white' 
    : 'text-gray-900 dark:text-white';

  const linkColor = isTransparent && !scrolled 
    ? 'text-white/90 hover:text-white' 
    : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2.5 rounded-xl shadow-lg">
                <BarChart3 className="h-7 w-7 text-white" />
              </div>
              <span className={`text-2xl font-bold ${textColor}`}>IBIAS</span>
            </Link>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden lg:flex items-center justify-center flex-1 mx-8">
            <div className="flex items-center space-x-8">
              {user ? (
                <>
                  <Link to="/dashboard" className={`transition-colors font-medium ${linkColor}`}>
                    Dashboard
                  </Link>
                  <Link to="/integrations" className={`transition-colors font-medium ${linkColor}`}>
                    Integrations
                  </Link>
                  <Link to="/settings" className={`transition-colors font-medium ${linkColor}`}>
                    Settings
                  </Link>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => scrollToSection('features')} 
                    className={`transition-colors font-medium ${linkColor}`}
                  >
                    Features
                  </button>
                  <button 
                    onClick={() => scrollToSection('industries')} 
                    className={`transition-colors font-medium ${linkColor}`}
                  >
                    Industries
                  </button>
                  <button 
                    onClick={() => scrollToSection('testimonials')} 
                    className={`transition-colors font-medium ${linkColor}`}
                  >
                    Testimonials
                  </button>
                  <button 
                    onClick={() => scrollToSection('pricing')} 
                    className={`transition-colors font-medium ${linkColor}`}
                  >
                    Pricing
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {user ? (
              <button
                onClick={handleLogout}
                className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors font-medium"
              >
                Logout
              </button>
            ) : (
              <>
                <Link 
                  to="/auth" 
                  className={`transition-colors font-medium ${linkColor}`}
                >
                  Sign In
                </Link>
                <Link 
                  to="/auth" 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
            
            <button
              onClick={toggleDarkMode}
              className={`p-3 rounded-xl transition-colors ${
                isTransparent && !scrolled 
                  ? 'bg-white/10 text-white hover:bg-white/20' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-3">
            <button
              onClick={toggleDarkMode}
              className={`p-2.5 rounded-xl ${
                isTransparent && !scrolled 
                  ? 'bg-white/10 text-white' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2.5 rounded-xl ${
                isTransparent && !scrolled 
                  ? 'bg-white/10 text-white' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200/20 dark:border-gray-700/20">
          <div className="px-4 pt-4 pb-6 space-y-3">
            {user ? (
              <>
                <Link to="/dashboard" className="block px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  Dashboard
                </Link>
                <Link to="/integrations" className="block px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  Integrations
                </Link>
                <Link to="/settings" className="block px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-3 text-red-600 dark:text-red-400 font-medium rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => scrollToSection('features')} 
                  className="block w-full text-left px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Features
                </button>
                <button 
                  onClick={() => scrollToSection('industries')} 
                  className="block w-full text-left px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Industries
                </button>
                <button 
                  onClick={() => scrollToSection('testimonials')} 
                  className="block w-full text-left px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Testimonials
                </button>
                <button 
                  onClick={() => scrollToSection('pricing')} 
                  className="block w-full text-left px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Pricing
                </button>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
                  <Link to="/auth" className="block px-4 py-3 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                    Sign In
                  </Link>
                  <Link to="/auth" className="block mt-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg text-center">
                    Get Started
                  </Link>
                </div>
              </>
            )}
            

          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;