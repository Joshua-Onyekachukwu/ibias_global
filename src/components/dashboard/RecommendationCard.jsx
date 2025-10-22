import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Star, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  Edit,
  Trash2,
  Calendar,
  Tag,
  FileText,
  CheckSquare,
  Award,
  MessageSquare,
  Bookmark,
  Target,
  Flag,
  User
} from 'lucide-react';
import PropTypes from 'prop-types';
import { format } from 'date-fns';

const RecommendationCard = ({ recommendation, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'In Progress':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
        return CheckCircle;
      case 'In Progress':
        return Clock;
      default:
        return AlertCircle;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'Low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };
  
  const StatusIcon = getStatusIcon(recommendation.status);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${getStatusColor(recommendation.status)} mr-3`}>
              <StatusIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {recommendation.category}
              </h3>
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3.5 w-3.5 mr-1" />
                {recommendation.date ? format(new Date(recommendation.date), 'MMM d, yyyy') : 'No date'}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {recommendation.priority && (
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(recommendation.priority)}`}>
                {recommendation.priority}
              </span>
            )}
            
            {recommendation.successRating > 0 && (
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= recommendation.successRating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300 dark:text-gray-600'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          {recommendation.recommendation}
        </p>
        
        <div className="flex flex-wrap items-center justify-between gap-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(recommendation.status)}`}>
              {recommendation.status}
            </span>
            
            {recommendation.assignee && (
              <span className="flex items-center px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                <User className="h-3 w-3 mr-1" />
                {recommendation.assignee}
              </span>
            )}
            
            {recommendation.targetCompletionDate && (
              <span className="flex items-center px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300">
                <Target className="h-3 w-3 mr-1" />
                Due: {format(new Date(recommendation.targetCompletionDate), 'MMM d, yyyy')}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit(recommendation.id)}
              className="p-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(recommendation.id)}
              className="p-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>
        
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendation.implementationSteps && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <CheckSquare className="h-3.5 w-3.5 mr-1 text-blue-500" />
                    Implementation Steps
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                    {recommendation.implementationSteps}
                  </p>
                </div>
              )}
              
              {recommendation.outcome && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <Award className="h-3.5 w-3.5 mr-1 text-blue-500" />
                    Outcome
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {recommendation.outcome}
                  </p>
                </div>
              )}
              
              {recommendation.goalAchieved && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <Target className="h-3.5 w-3.5 mr-1 text-purple-500" />
                    Goal Achievement
                  </h4>
                  <p className={`text-sm ${
                    recommendation.goalAchieved === 'Pass'
                      ? 'text-green-600 dark:text-green-400'
                      : recommendation.goalAchieved === 'Fail'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {recommendation.goalAchieved}
                  </p>
                </div>
              )}
              
              {recommendation.timeToImplement && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <Clock className="h-3.5 w-3.5 mr-1 text-green-500" />
                    Implementation Time
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {recommendation.timeToImplement} days
                  </p>
                </div>
              )}
              
              {recommendation.challenges && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <AlertCircle className="h-3.5 w-3.5 mr-1 text-red-500" />
                    Challenges
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {recommendation.challenges}
                  </p>
                </div>
              )}
              
              {recommendation.notes && (
                <div className="md:col-span-2">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <MessageSquare className="h-3.5 w-3.5 mr-1 text-gray-500" />
                    Notes
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {recommendation.notes}
                  </p>
                </div>
              )}
              
              {recommendation.lessonsLearned && (
                <div className="md:col-span-2">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center mb-1">
                    <Lightbulb className="h-3.5 w-3.5 mr-1 text-yellow-500" />
                    Lessons Learned
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {recommendation.lessonsLearned}
                  </p>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <div>
                Created by: {recommendation.createdBy || 'Unknown'}
              </div>
              <div>
                Last modified: {recommendation.lastModified ? format(new Date(recommendation.lastModified), 'MMM d, yyyy h:mm a') : 'Unknown'}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

RecommendationCard.propTypes = {
  recommendation: PropTypes.shape({
    id: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    recommendation: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    priority: PropTypes.string,
    assignee: PropTypes.string,
    successRating: PropTypes.number,
    implementationSteps: PropTypes.string,
    outcome: PropTypes.string,
    goalAchieved: PropTypes.string,
    timeToImplement: PropTypes.string,
    challenges: PropTypes.string,
    notes: PropTypes.string,
    lessonsLearned: PropTypes.string,
    targetCompletionDate: PropTypes.string,
    lastModified: PropTypes.string,
    createdBy: PropTypes.string,
    modifiedBy: PropTypes.string
  }).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default RecommendationCard;