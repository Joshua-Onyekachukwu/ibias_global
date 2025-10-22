import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Edit3, 
  Save, 
  X, 
  Target, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  Info,
  Settings
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import toast from 'react-hot-toast';

const EditableKPICard = ({ 
  title, 
  value, 
  change, 
  changeType = 'positive', 
  icon: Icon,
  format = 'number',
  className = '',
  goal = null,
  onGoalUpdate,
  description = '',
  target = null,
  unit = '',
  id
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editGoal, setEditGoal] = useState(goal || '');
  const [editTarget, setEditTarget] = useState(target || '');
  const [editDescription, setEditDescription] = useState(description || '');
  const [isLoading, setIsLoading] = useState(false);

  // Calculate progress percentage
  const progressPercentage = useMemo(() => {
    if (!goal || !value) return 0;
    const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.-]/g, '')) : value;
    const numericGoal = typeof goal === 'string' ? parseFloat(goal.replace(/[^0-9.-]/g, '')) : goal;
    return Math.min((numericValue / numericGoal) * 100, 100);
  }, [value, goal]);

  // Determine goal status
  const goalStatus = useMemo(() => {
    if (!goal) return 'no-goal';
    if (progressPercentage >= 100) return 'achieved';
    if (progressPercentage >= 80) return 'on-track';
    if (progressPercentage >= 50) return 'behind';
    return 'critical';
  }, [progressPercentage, goal]);

  const formatValue = (val) => {
    if (!val) return '0';
    const numericVal = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.-]/g, '')) : val;
    
    if (format === 'currency') {
      return `$${numericVal.toLocaleString()}`;
    }
    if (format === 'percentage') {
      return `${numericVal}%`;
    }
    return numericVal.toLocaleString();
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const goalData = {
        id,
        goal: editGoal,
        target: editTarget,
        description: editDescription,
        updatedAt: new Date().toISOString()
      };

      if (onGoalUpdate) {
        await onGoalUpdate(goalData);
      }

      setIsEditing(false);
      toast.success('Goal updated successfully!');
    } catch (error) {
      toast.error('Failed to update goal');
      console.error('Error updating goal:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setEditGoal(goal || '');
    setEditTarget(target || '');
    setEditDescription(description || '');
    setIsEditing(false);
  };

  const isPositive = changeType === 'positive';
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  const getStatusColor = () => {
    switch (goalStatus) {
      case 'achieved': return 'text-green-600 bg-green-50 border-green-200';
      case 'on-track': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'behind': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getProgressColor = () => {
    switch (goalStatus) {
      case 'achieved': return 'bg-green-500';
      case 'on-track': return 'bg-blue-500';
      case 'behind': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };

  const getStatusIcon = () => {
    switch (goalStatus) {
      case 'achieved': return CheckCircle;
      case 'on-track': return Target;
      case 'behind': return AlertTriangle;
      case 'critical': return AlertTriangle;
      default: return Info;
    }
  };

  const StatusIcon = getStatusIcon();

  return (
    <motion.div
      layout
      className={`relative ${className}`}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`h-full transition-all duration-300 hover:shadow-lg ${getStatusColor()}`}>
        <CardContent className="p-6">
          {/* Header with edit button */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              {Icon && (
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Icon className="h-5 w-5 text-gray-600" />
                </div>
              )}
              <div>
                <h3 className="text-sm font-medium text-gray-700">{title}</h3>
                {description && !isEditing && (
                  <p className="text-xs text-gray-500 mt-1">{description}</p>
                )}
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              className="h-8 w-8 p-0 hover:bg-white/50"
            >
              {isEditing ? <X className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
            </Button>
          </div>

          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div
                key="editing"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <Label htmlFor={`goal-${id}`} className="text-xs font-medium">
                    Goal {unit && `(${unit})`}
                  </Label>
                  <Input
                    id={`goal-${id}`}
                    type="number"
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value)}
                    placeholder="Set your goal..."
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor={`target-${id}`} className="text-xs font-medium">
                    Target Date
                  </Label>
                  <Input
                    id={`target-${id}`}
                    type="date"
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor={`description-${id}`} className="text-xs font-medium">
                    Description
                  </Label>
                  <Input
                    id={`description-${id}`}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Add description..."
                    className="mt-1"
                  />
                </div>

                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={isLoading}
                    className="flex-1"
                  >
                    <Save className="h-3 w-3 mr-1" />
                    {isLoading ? 'Saving...' : 'Save'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="display"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Main value display */}
                <div className="mb-4">
                  <div className="text-3xl font-bold text-gray-900">
                    {formatValue(value)}
                  </div>
                  
                  {change !== undefined && (
                    <div className={`flex items-center mt-2 text-sm ${
                      isPositive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      <TrendIcon className="h-4 w-4 mr-1" />
                      <span>{Math.abs(change)}% from last month</span>
                    </div>
                  )}
                </div>

                {/* Goal progress section */}
                {goal && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <StatusIcon className="h-4 w-4" />
                        <span className="font-medium">Goal: {formatValue(goal)}</span>
                      </div>
                      <span className="font-bold">{Math.round(progressPercentage)}%</span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${getProgressColor()}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>

                    {/* Goal status */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        {goalStatus === 'achieved' && 'Goal Achieved! 🎉'}
                        {goalStatus === 'on-track' && 'On Track'}
                        {goalStatus === 'behind' && 'Behind Target'}
                        {goalStatus === 'critical' && 'Needs Attention'}
                      </span>
                      {target && (
                        <span className="text-gray-500">
                          Target: {new Date(target).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* No goal set message */}
                {!goal && (
                  <div className="text-center py-4 text-gray-500">
                    <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No goal set</p>
                    <p className="text-xs">Click edit to set a goal</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default EditableKPICard;