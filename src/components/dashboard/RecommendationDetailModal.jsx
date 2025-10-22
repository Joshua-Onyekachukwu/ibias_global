import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  Save,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  CheckSquare,
  Target,
  Award,
  Star,
  AlertTriangle,
  Clock,
  User,
  Lightbulb,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';

const RecommendationDetailModal = ({ 
  recommendation, 
  onClose, 
  onSave, 
  onDelete, 
  onToggleHidden, 
  isHidden 
}) => {
  const [editedRecommendation, setEditedRecommendation] = useState(recommendation);
  const [isEditing, setIsEditing] = useState(false);

  const handleInputChange = (field, value) => {
    setEditedRecommendation(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveChanges = () => {
    onSave(editedRecommendation);
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Recommendation':
        return Lightbulb;
      case 'Risk':
        return AlertTriangle;
      case 'Opportunity':
        return TrendingUp;
      default:
        return CheckSquare;
    }
  };

  // Get category color
  const getCategoryColor = (category) => {
    switch (category) {
      case 'Recommendation':
        return 'blue';
      case 'Risk':
        return 'red';
      case 'Opportunity':
        return 'green';
      default:
        return 'gray';
    }
  };

  const CategoryIcon = getCategoryIcon(recommendation.category);
  const categoryColor = getCategoryColor(recommendation.category);

  const colorClasses = {
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
    green: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  };

  const statusOptions = ['Not Started', 'In Progress', 'Completed', 'Cancelled'];
  const priorityOptions = ['High', 'Medium', 'Low'];
  const categoryOptions = ['Recommendation', 'Risk', 'Opportunity'];
  const goalAchievedOptions = ['Pass', 'Fail', 'Partial', 'Not Applicable'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${colorClasses[categoryColor]} mr-3`}>
              <CategoryIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {isEditing ? 'Edit Recommendation' : recommendation.category}
              </h2>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {recommendation.date ? format(new Date(recommendation.date), 'MMM d, yyyy') : 'No date'}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-6">
          {isEditing ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={editedRecommendation.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  {categoryOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Recommendation
                </label>
                <textarea
                  value={editedRecommendation.recommendation}
                  onChange={(e) => handleInputChange('recommendation', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    value={editedRecommendation.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    {statusOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <select
                    value={editedRecommendation.priority || 'Medium'}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    {priorityOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Assignee
                  </label>
                  <input
                    type="text"
                    value={editedRecommendation.assignee || ''}
                    onChange={(e) => handleInputChange('assignee', e.target.value)}
                    placeholder="Assign to someone"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target Completion Date
                </label>
                <input
                  type="date"
                  value={editedRecommendation.targetCompletionDate ? new Date(editedRecommendation.targetCompletionDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => handleInputChange('targetCompletionDate', e.target.value ? new Date(e.target.value).toISOString() : null)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Implementation Steps
                </label>
                <textarea
                  value={editedRecommendation.implementationSteps || ''}
                  onChange={(e) => handleInputChange('implementationSteps', e.target.value)}
                  rows={3}
                  placeholder="List the steps needed to implement this recommendation"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              {editedRecommendation.status === 'Completed' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Outcome
                    </label>
                    <textarea
                      value={editedRecommendation.outcome || ''}
                      onChange={(e) => handleInputChange('outcome', e.target.value)}
                      rows={3}
                      placeholder="Describe the outcome of implementing this recommendation"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Success Rating (1-5 stars)
                    </label>
                    <div className="flex items-center space-x-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => handleInputChange('successRating', rating)}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              rating <= (editedRecommendation.successRating || 0)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Goal Achievement
                    </label>
                    <select
                      value={editedRecommendation.goalAchieved || 'Not Applicable'}
                      onChange={(e) => handleInputChange('goalAchieved', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      {goalAchievedOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Time to Implement (days)
                    </label>
                    <input
                      type="number"
                      value={editedRecommendation.timeToImplement || ''}
                      onChange={(e) => handleInputChange('timeToImplement', e.target.value)}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Challenges
                </label>
                <textarea
                  value={editedRecommendation.challenges || ''}
                  onChange={(e) => handleInputChange('challenges', e.target.value)}
                  rows={2}
                  placeholder="Describe any challenges encountered"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Notes
                </label>
                <textarea
                  value={editedRecommendation.notes || ''}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={3}
                  placeholder="Additional notes"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Lessons Learned
                </label>
                <textarea
                  value={editedRecommendation.lessonsLearned || ''}
                  onChange={(e) => handleInputChange('lessonsLearned', e.target.value)}
                  rows={3}
                  placeholder="What did you learn from implementing this recommendation?"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recommendation</h3>
                <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
                  {recommendation.recommendation}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Status</h4>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    recommendation.status === 'Completed' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' 
                      : recommendation.status === 'In Progress'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                      : recommendation.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}>
                    {recommendation.status}
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Priority</h4>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    recommendation.priority === 'High' 
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300' 
                      : recommendation.priority === 'Medium'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                  }`}>
                    {recommendation.priority || 'Medium'}
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Assignee</h4>
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-gray-900 dark:text-white">
                      {recommendation.assignee || 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>
              
              {recommendation.implementationSteps && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                    <CheckSquare className="h-4 w-4 mr-2 text-blue-500" />
                    Implementation Steps
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                    {recommendation.implementationSteps}
                  </p>
                </div>
              )}
              
              {recommendation.targetCompletionDate && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                    <Target className="h-4 w-4 mr-2 text-purple-500" />
                    Target Completion Date
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    {format(new Date(recommendation.targetCompletionDate), 'MMMM d, yyyy')}
                  </p>
                </div>
              )}
              
              {recommendation.status === 'Completed' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendation.outcome && (
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                        <Award className="h-4 w-4 mr-2 text-blue-500" />
                        Outcome
                      </h4>
                      <p className="text-gray-700 dark:text-gray-300">
                        {recommendation.outcome}
                      </p>
                    </div>
                  )}
                  
                  {recommendation.goalAchieved && (
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                        <Target className="h-4 w-4 mr-2 text-purple-500" />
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
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-green-500" />
                        Implementation Time
                      </h4>
                      <p className="text-gray-700 dark:text-gray-300">
                        {recommendation.timeToImplement} days
                      </p>
                    </div>
                  )}
                  
                  {recommendation.successRating > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                        <Star className="h-4 w-4 mr-2 text-yellow-500" />
                        Success Rating
                      </h4>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-5 w-5 ${
                              star <= recommendation.successRating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {recommendation.challenges && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
                    Challenges
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    {recommendation.challenges}
                  </p>
                </div>
              )}
              
              {recommendation.notes && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2 text-gray-500" />
                    Notes
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    {recommendation.notes}
                  </p>
                </div>
              )}
              
              {recommendation.lessonsLearned && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                    <Lightbulb className="h-4 w-4 mr-2 text-yellow-500" />
                    Lessons Learned
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    {recommendation.lessonsLearned}
                  </p>
                </div>
              )}
              
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                  <CheckSquare className="h-4 w-4 mr-2 text-blue-500" />
                  Metadata
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Created by:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{recommendation.createdBy || 'Unknown'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Created on:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {recommendation.date ? format(new Date(recommendation.date), 'MMM d, yyyy') : 'Unknown'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Last modified by:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">{recommendation.modifiedBy || 'Unknown'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Last modified:</span>
                    <span className="ml-2 text-gray-900 dark:text-white">
                      {recommendation.lastModified ? format(new Date(recommendation.lastModified), 'MMM d, yyyy') : 'Unknown'}
                    </span>
                  </div>
                  {recommendation.source && (
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Source:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{recommendation.source}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="sticky bottom-0 z-10 bg-white dark:bg-gray-800 p-6 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleSaveChanges}
                  className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => onToggleHidden(recommendation.id)}
                  className="flex items-center px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {isHidden ? (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Unhide
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      Hide
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => onDelete(recommendation.id)}
                  className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default RecommendationDetailModal;