import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Lock, 
  Key, 
  RefreshCw,
  Eye,
  EyeOff,
  UserCheck,
  Server,
  Database
} from 'lucide-react';

const SecurityAuditWidget = () => {
  const [securityStatus, setSecurityStatus] = useState({
    score: 85,
    lastScan: new Date(),
    issues: [],
    checks: []
  });
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    runSecurityAudit();
  }, []);

  const runSecurityAudit = async () => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock security audit results
      const mockChecks = [
        { 
          id: 'auth', 
          name: 'Authentication', 
          status: 'passed', 
          details: 'Multi-factor authentication available',
          icon: UserCheck
        },
        { 
          id: 'data', 
          name: 'Data Encryption', 
          status: 'passed', 
          details: 'All data is encrypted at rest and in transit',
          icon: Lock
        },
        { 
          id: 'api', 
          name: 'API Security', 
          status: 'passed', 
          details: 'API endpoints properly secured',
          icon: Key
        },
        { 
          id: 'firestore', 
          name: 'Firestore Rules', 
          status: 'warning', 
          details: 'Some collections may need stricter access controls',
          icon: Database
        },
        { 
          id: 'deps', 
          name: 'Dependencies', 
          status: 'warning', 
          details: '2 packages have minor vulnerabilities',
          icon: Server
        }
      ];
      
      const mockIssues = [
        {
          id: 'firestore-rules',
          severity: 'medium',
          title: 'Firestore Security Rules Need Review',
          description: 'Some collections may have overly permissive read access',
          recommendation: 'Review and tighten Firestore security rules'
        },
        {
          id: 'outdated-deps',
          severity: 'low',
          title: 'Outdated Dependencies',
          description: '2 npm packages have reported vulnerabilities',
          recommendation: 'Update dependencies to latest versions'
        }
      ];
      
      setSecurityStatus({
        score: 85,
        lastScan: new Date(),
        issues: mockIssues,
        checks: mockChecks
      });
    } catch (error) {
      console.error('Security audit error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'medium': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20';
      case 'low': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'passed': return 'text-green-600 dark:text-green-400';
      case 'warning': return 'text-yellow-600 dark:text-yellow-400';
      case 'failed': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed': return CheckCircle;
      case 'warning': return AlertTriangle;
      case 'failed': return AlertTriangle;
      default: return CheckCircle;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-2 rounded-lg mr-3">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Security Status
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              System security assessment
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            {showDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            onClick={runSecurityAudit}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="relative w-16 h-16">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="3"
                strokeDasharray="100, 100"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={securityStatus.score >= 80 ? "#10B981" : securityStatus.score >= 60 ? "#F59E0B" : "#EF4444"}
                strokeWidth="3"
                strokeDasharray={`${securityStatus.score}, 100`}
              />
              <text x="18" y="20.5" textAnchor="middle" fontSize="10" fill="currentColor" className="text-gray-900 dark:text-white font-bold">
                {securityStatus.score}%
              </text>
            </svg>
          </div>
          <div className="ml-4">
            <h4 className="text-lg font-bold text-gray-900 dark:text-white">
              {securityStatus.score >= 80 ? 'Good' : securityStatus.score >= 60 ? 'Fair' : 'Poor'}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Security Score
            </p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {securityStatus.issues.length} {securityStatus.issues.length === 1 ? 'issue' : 'issues'} found
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Last scan: {securityStatus.lastScan.toLocaleTimeString()}
          </p>
        </div>
      </div>
      
      {showDetails && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-6"
        >
          {/* Security Checks */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
              Security Checks
            </h4>
            <div className="space-y-2">
              {securityStatus.checks.map((check) => {
                const StatusIcon = getStatusIcon(check.status);
                return (
                  <div key={check.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center">
                      <check.icon className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {check.name}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          {check.details}
                        </div>
                      </div>
                    </div>
                    <StatusIcon className={`h-5 w-5 ${getStatusColor(check.status)}`} />
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Security Issues */}
          {securityStatus.issues.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Issues to Address
              </h4>
              <div className="space-y-3">
                {securityStatus.issues.map((issue) => (
                  <div key={issue.id} className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(issue.severity)}`}>
                          {issue.severity.toUpperCase()}
                        </span>
                        <h5 className="ml-2 font-medium text-gray-900 dark:text-white">
                          {issue.title}
                        </h5>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      {issue.description}
                    </p>
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      Recommendation: {issue.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
      
      {!showDetails && securityStatus.issues.length > 0 && (
        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 mr-3" />
            <div>
              <h4 className="font-medium text-yellow-800 dark:text-yellow-300 mb-1">Security Recommendations</h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-200">
                {securityStatus.issues.length} {securityStatus.issues.length === 1 ? 'issue' : 'issues'} found that should be addressed. Click the eye icon to view details.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurityAuditWidget;