import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  FileText, 
  Table, 
  BarChart3,
  Calendar,
  Filter,
  Settings,
  CheckCircle,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import ExportToPDF from './ExportToPDF';

const DataExportOptions = ({ dashboardData, liveData, userProfile }) => {
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exportFormat, setExportFormat] = useState('csv');
  const [dateRange, setDateRange] = useState('30d');
  const [selectedMetrics, setSelectedMetrics] = useState(['revenue', 'users', 'conversion']);
  
  const exportFormats = [
    { id: 'csv', name: 'CSV', icon: Table, description: 'Comma-separated values for spreadsheets' },
    { id: 'pdf', name: 'PDF', icon: FileText, description: 'Formatted report with charts and tables' },
    { id: 'excel', name: 'Excel', icon: BarChart3, description: 'Excel workbook with multiple sheets' }
  ];

  const availableMetrics = [
    { id: 'revenue', name: 'Revenue' },
    { id: 'users', name: 'Users' },
    { id: 'conversion', name: 'Conversion Rate' },
    { id: 'sessions', name: 'Sessions' },
    { id: 'pageviews', name: 'Page Views' },
    { id: 'bounceRate', name: 'Bounce Rate' },
    { id: 'avgOrderValue', name: 'Avg Order Value' },
    { id: 'customerLifetimeValue', name: 'Customer LTV' }
  ];

  const handleExport = async () => {
    try {
      toast.loading(`Exporting data as ${exportFormat.toUpperCase()}...`);
      
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const exportData = {
        format: exportFormat,
        dateRange,
        metrics: selectedMetrics,
        timestamp: new Date().toISOString()
      };

      console.log('Exporting data:', exportData);
      
      toast.dismiss();
      toast.success(`Successfully exported data as ${exportFormat.toUpperCase()}`);
      setShowExportOptions(false);
    } catch (error) {
      toast.dismiss();
      toast.error('Failed to export data');
    }
  };

  const toggleMetric = (metricId) => {
    setSelectedMetrics(prev => 
      prev.includes(metricId) 
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        <ExportToPDF 
          dashboardData={dashboardData}
          liveData={liveData}
          userProfile={userProfile}
        />
        
        <button
          onClick={() => setShowExportOptions(!showExportOptions)}
          className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <Settings className="h-4 w-4 text-gray-600 dark:text-gray-300" />
        </button>
      </div>
      
      {showExportOptions && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              Export Options
            </h3>
            <button
              onClick={() => setShowExportOptions(false)}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="h-4 w-4 text-gray-500" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Export Format
              </label>
              <div className="space-y-2">
                {exportFormats.map((format) => (
                  <button
                    key={format.id}
                    onClick={() => setExportFormat(format.id)}
                    className={`flex items-center w-full p-2 rounded-lg transition-colors ${
                      exportFormat === format.id 
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' 
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    <format.icon className={`h-4 w-4 mr-2 ${
                      exportFormat === format.id ? 'text-blue-600' : 'text-gray-400'
                    }`} />
                    <div className="text-left">
                      <div className="text-sm font-medium">{format.name}</div>
                    </div>
                    {exportFormat === format.id && (
                      <CheckCircle className="h-4 w-4 text-blue-600 ml-auto" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date Range
              </label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 3 months</option>
                <option value="1y">Last year</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Metrics to Include
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                {availableMetrics.map((metric) => (
                  <label key={metric.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedMetrics.includes(metric.id)}
                      onChange={() => toggleMetric(metric.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {metric.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            
            <button
              onClick={handleExport}
              disabled={selectedMetrics.length === 0}
              className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default DataExportOptions;