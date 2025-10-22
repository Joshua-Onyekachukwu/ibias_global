import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  FileText, 
  Calendar,
  Filter,
  Search,
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Settings,
  Mail,
  Share2
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useTheme } from '../context/ThemeContext';
import { useDashboard } from '../context/DashboardContext';
import { useAuth } from '../context/AuthContext';

const Reports = () => {
  const { darkMode } = useTheme();
  const { liveData } = useDashboard();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const reportCategories = [
    { id: 'all', name: 'All Reports', count: 12 },
    { id: 'financial', name: 'Financial', count: 4 },
    { id: 'analytics', name: 'Analytics', count: 3 },
    { id: 'customer', name: 'Customer', count: 3 },
    { id: 'operational', name: 'Operational', count: 2 }
  ];

  const [reports, setReports] = useState([
    {
      id: 1,
      name: 'Monthly Revenue Report',
      description: 'Comprehensive revenue analysis with trends and forecasts',
      category: 'financial',
      type: 'PDF',
      size: '2.4 MB',
      lastGenerated: '2024-01-15T10:30:00Z',
      status: 'ready',
      downloadCount: 45,
      icon: DollarSign,
      color: 'green'
    },
    {
      id: 2,
      name: 'Customer Analytics Dashboard',
      description: 'Customer behavior, segmentation, and lifetime value analysis',
      category: 'customer',
      type: 'Excel',
      size: '1.8 MB',
      lastGenerated: '2024-01-14T15:45:00Z',
      status: 'ready',
      downloadCount: 32,
      icon: Users,
      color: 'blue'
    },
    {
      id: 3,
      name: 'Performance Metrics Summary',
      description: 'Key performance indicators and operational metrics',
      category: 'analytics',
      type: 'PDF',
      size: '3.1 MB',
      lastGenerated: '2024-01-13T09:15:00Z',
      status: 'ready',
      downloadCount: 28,
      icon: BarChart3,
      color: 'purple'
    },
    {
      id: 4,
      name: 'Weekly Sales Breakdown',
      description: 'Detailed sales analysis by product, region, and channel',
      category: 'financial',
      type: 'CSV',
      size: '856 KB',
      lastGenerated: '2024-01-12T14:20:00Z',
      status: 'generating',
      downloadCount: 67,
      icon: TrendingUp,
      color: 'orange'
    },
    {
      id: 5,
      name: 'Customer Satisfaction Survey',
      description: 'Customer feedback analysis and satisfaction metrics',
      category: 'customer',
      type: 'PDF',
      size: '1.2 MB',
      lastGenerated: '2024-01-11T11:30:00Z',
      status: 'ready',
      downloadCount: 19,
      icon: Users,
      color: 'teal'
    },
    {
      id: 6,
      name: 'Operational Efficiency Report',
      description: 'Process optimization and efficiency metrics',
      category: 'operational',
      type: 'Excel',
      size: '2.7 MB',
      lastGenerated: '2024-01-10T16:45:00Z',
      status: 'ready',
      downloadCount: 23,
      icon: Settings,
      color: 'gray'
    }
  ]);

  const filteredReports = reports.filter(report => {
    const matchesCategory = selectedCategory === 'all' || report.category === selectedCategory;
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const generateReport = (reportId) => {
    setIsGenerating(true);
    setReports(prev => prev.map(report => 
      report.id === reportId 
        ? { ...report, status: 'generating' }
        : report
    ));

    setTimeout(() => {
      setReports(prev => prev.map(report => 
        report.id === reportId 
          ? { 
              ...report, 
              status: 'ready', 
              lastGenerated: new Date().toISOString(),
              downloadCount: report.downloadCount + 1
            }
          : report
      ));
      setIsGenerating(false);
    }, 3000);
  };

  const downloadReport = (report) => {
    // Simulate download
    console.log(`Downloading ${report.name}`);
    setReports(prev => prev.map(r => 
      r.id === report.id 
        ? { ...r, downloadCount: r.downloadCount + 1 }
        : r
    ));
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ready':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">Ready</Badge>;
      case 'generating':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">Generating</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300">Error</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Export</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Generate, download, and manage your business reports
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="dark:border-gray-600 dark:text-gray-300"
            >
              <Settings className="h-4 w-4 mr-2" />
              Schedule
            </Button>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
              <FileText className="h-4 w-4 mr-2" />
              New Report
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Reports</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{reports.length}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Downloads This Month</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {reports.reduce((sum, report) => sum + report.downloadCount, 0)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <Download className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Ready Reports</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {reports.filter(r => r.status === 'ready').length}
                  </p>
                </div>
                <div className="h-12 w-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Generating</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {reports.filter(r => r.status === 'generating').length}
                  </p>
                </div>
                <div className="h-12 w-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search reports..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {reportCategories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className="whitespace-nowrap dark:border-gray-600"
                  >
                    {category.name} ({category.count})
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredReports.map((report) => {
            const IconComponent = report.icon;
            return (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-12 w-12 bg-${report.color}-100 dark:bg-${report.color}-900/20 rounded-lg flex items-center justify-center`}>
                          <IconComponent className={`h-6 w-6 text-${report.color}-600 dark:text-${report.color}-400`} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">{report.name}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{report.description}</p>
                        </div>
                      </div>
                      {getStatusBadge(report.status)}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Type:</span>
                        <span className="ml-2 font-medium text-gray-900 dark:text-white">{report.type}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Size:</span>
                        <span className="ml-2 font-medium text-gray-900 dark:text-white">{report.size}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Downloads:</span>
                        <span className="ml-2 font-medium text-gray-900 dark:text-white">{report.downloadCount}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Updated:</span>
                        <span className="ml-2 font-medium text-gray-900 dark:text-white">
                          {formatDate(report.lastGenerated)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {report.status === 'ready' ? (
                        <Button
                          size="sm"
                          onClick={() => downloadReport(report)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      ) : report.status === 'generating' ? (
                        <Button size="sm" disabled>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Generating...
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => generateReport(report.id)}
                          disabled={isGenerating}
                          className="dark:border-gray-600"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Generate
                        </Button>
                      )}
                      <Button size="sm" variant="outline" className="dark:border-gray-600">
                        <Share2 className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                      <Button size="sm" variant="outline" className="dark:border-gray-600">
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {filteredReports.length === 0 && (
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No reports found</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try adjusting your search criteria or create a new report.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Reports;