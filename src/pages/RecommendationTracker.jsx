import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckSquare, 
  Plus, 
  Filter, 
  Search, 
  Trash2, 
  Edit, 
  X, 
  Save,
  Calendar,
  Clock,
  Target,
  Award,
  Star,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  User,
  Flag,
  RefreshCw,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  Zap,
  Brain
} from 'lucide-react';
import { format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import RecommendationCard from '../components/dashboard/RecommendationCard';
import RecommendationInsights from '../components/dashboard/RecommendationInsights';
import RecommendationDetailModal from '../components/dashboard/RecommendationDetailModal';
import { supabase } from '../services/supabase';
import toast from 'react-hot-toast';
import aiService from '../services/ai';

const RecommendationTracker = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState([]);
  const [hiddenRecommendations, setHiddenRecommendations] = useState([]);
  const [showHidden, setShowHidden] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRecommendation, setCurrentRecommendation] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [showInsights, setShowInsights] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState(null);

  // Helper function to safely format dates
  const formatDate = (timestamp) => {
    try {
      if (!timestamp) {
        return 'Unknown date';
      }
      
      let date;
      
      // Handle Firestore Timestamp objects
      if (timestamp && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate();
      } 
      // Handle ISO strings or other date formats
      else if (typeof timestamp === 'string' || timestamp instanceof Date) {
        date = new Date(timestamp);
      } 
      // Handle numeric timestamps
      else if (typeof timestamp === 'number') {
        date = new Date(timestamp);
      } 
      else {
        return 'Invalid date';
      }
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      
      return format(date, 'MMM d, h:mm a');
    } catch (error) {
      console.error('Error formatting date:', error, timestamp);
      return 'Invalid date';
    }
  };

  // Load recommendations from Supabase
  const loadRecommendations = useCallback(async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Get recommendations from Supabase
      const { data, error } = await supabase
        .from('ai_recommendations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      const loadedRecommendations = data.map(rec => ({
        id: rec.id,
        date: rec.created_at,
        category: rec.category || 'Recommendation',
        recommendation: rec.recommendation_text,
        status: rec.status || 'Not Started',
        priority: rec.priority || 'Medium',
        successRating: rec.success_rating || 0,
        source: rec.source || 'AI',
        createdBy: rec.created_by || 'AI Assistant',
        lastModified: rec.updated_at || rec.created_at,
        hidden: rec.hidden || false,
        impact: rec.impact,
        confidence: rec.confidence,
        implementation_notes: rec.implementation_notes
      }));
      
      setRecommendations(loadedRecommendations);
      
      // Load hidden recommendations from localStorage
      const savedHidden = localStorage.getItem(`hidden_recommendations_${user.id}`);
      if (savedHidden) {
        setHiddenRecommendations(JSON.parse(savedHidden));
      }
      
      // Load recent activity
      await loadRecentActivity();
      
    } catch (error) {
      console.error('Error loading recommendations:', error);
      toast.error('Error loading recommendations: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Load recent activity from Supabase
  const loadRecentActivity = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('implementation_tracking')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      
      const activity = data.map(item => ({
        id: item.id,
        timestamp: item.created_at,
        action: item.status,
        recommendation: item.feature_type,
        details: item.notes || '',
        user: user.email || 'User'
      }));
      
      setRecentActivity(activity);
    } catch (error) {
      console.error('Error loading activity:', error);
    }
  };

  // Import AI recommendations if none exist
  const importAIRecommendations = useCallback(async () => {
    if (!user || recommendations.length > 0) return;
    
    try {
      // Generate AI insights using the service
      const insights = await aiService.generateInsights({
        revenue: 125000,
        customers: 2847,
        conversionRate: 3.2,
        growthRate: 12
      });
      
      if (!insights) return;
      
      const newRecommendations = [];
      
      // Convert recommendations to recommendation objects
      if (insights.recommendations) {
        insights.recommendations.forEach((recommendation, index) => {
          newRecommendations.push({
            id: uuidv4(),
            date: new Date().toISOString(),
            category: 'Recommendation',
            recommendation: recommendation,
            status: 'Not Started',
            priority: index === 0 ? 'High' : index === 1 ? 'Medium' : 'Low',
            successRating: 0,
            source: 'AI',
            createdBy: 'AI Assistant',
            lastModified: new Date().toISOString(),
            hidden: false
          });
        });
      }
      
      // Convert opportunities to recommendation objects
      if (insights.opportunities) {
        insights.opportunities.forEach((opportunity, index) => {
          newRecommendations.push({
            id: uuidv4(),
            date: new Date().toISOString(),
            category: 'Opportunity',
            recommendation: opportunity,
            status: 'Not Started',
            priority: index === 0 ? 'Medium' : 'Low',
            successRating: 0,
            source: 'AI',
            createdBy: 'AI Assistant',
            lastModified: new Date().toISOString(),
            hidden: false
          });
        });
      }
      
      // Convert risks to recommendation objects
      if (insights.risks) {
        insights.risks.forEach((risk, index) => {
          newRecommendations.push({
            id: uuidv4(),
            date: new Date().toISOString(),
            category: 'Risk',
            recommendation: risk,
            status: 'Not Started',
            priority: index === 0 ? 'High' : 'Medium',
            successRating: 0,
            source: 'AI',
            createdBy: 'AI Assistant',
            lastModified: new Date().toISOString(),
            hidden: false
          });
        });
      }
      
      // Save recommendations to Supabase
      for (const recommendation of newRecommendations) {
        const { error } = await supabase
          .from('ai_recommendations')
          .insert([{
            id: recommendation.id,
            user_id: user.id,
            recommendation_text: recommendation.recommendation,
            category: recommendation.category,
            status: recommendation.status,
            priority: recommendation.priority,
            success_rating: recommendation.successRating,
            source: recommendation.source,
            created_by: recommendation.createdBy,
            hidden: recommendation.hidden
          }]);
        
        if (error) throw error;
        
        // Add to activity log
        const { error: activityError } = await supabase
          .from('implementation_tracking')
          .insert([{
            user_id: user.id,
            feature_type: recommendation.category,
            status: 'created',
            notes: `AI generated ${recommendation.category.toLowerCase()}: "${recommendation.recommendation.substring(0, 50)}..."`
          }]);
        
        if (activityError) console.error('Error logging activity:', activityError);
      }
      
      // Reload recommendations
      loadRecommendations();
      
      toast.success(`${newRecommendations.length} AI recommendations imported`);
    } catch (error) {
      console.error('Error importing AI recommendations:', error);
      toast.error('Failed to import AI recommendations');
    }
  }, [user, recommendations, loadRecommendations]);

  // Filter recommendations based on search query and filters
  useEffect(() => {
    let filtered = [...recommendations];
    
    // Filter by hidden status
    if (!showHidden) {
      filtered = filtered.filter(rec => !hiddenRecommendations.includes(rec.id));
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(rec => 
        rec.recommendation.toLowerCase().includes(query) ||
        rec.category.toLowerCase().includes(query) ||
        (rec.outcome && rec.outcome.toLowerCase().includes(query))
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(rec => rec.status === statusFilter);
    }
    
    // Apply category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(rec => rec.category === categoryFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(rec => rec.priority === priorityFilter);
    }
    
    setFilteredRecommendations(filtered);
  }, [recommendations, searchQuery, statusFilter, categoryFilter, priorityFilter, hiddenRecommendations, showHidden]);

  // Load recommendations on component mount
  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  // Import AI recommendations if none exist
  useEffect(() => {
    if (!isLoading && recommendations.length === 0) {
      importAIRecommendations();
    }
  }, [isLoading, recommendations, importAIRecommendations]);

  // Handle recommendation edit
  const handleEdit = (id) => {
    const recommendation = recommendations.find(rec => rec.id === id);
    if (recommendation) {
      setCurrentRecommendation(recommendation);
      setShowDetailModal(true);
    }
  };

  // Handle recommendation delete
  const handleDelete = async (id) => {
    if (!user) return;
    
    if (window.confirm('Are you sure you want to delete this recommendation?')) {
      try {
        // Delete from Supabase
        const { error } = await supabase
          .from('ai_recommendations')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id);
        
        if (error) throw error;
        
        // Add to activity log
        const recommendation = recommendations.find(rec => rec.id === id);
        const { error: activityError } = await supabase
          .from('implementation_tracking')
          .insert([{
            user_id: user.id,
            feature_type: recommendation.category,
            status: 'deleted',
            notes: `Deleted ${recommendation.category.toLowerCase()}: "${recommendation.recommendation.substring(0, 50)}..."`
          }]);
        
        if (activityError) console.error('Error logging activity:', activityError);
        
        // Update state
        setRecommendations(prev => prev.filter(rec => rec.id !== id));
        toast.success('Recommendation deleted successfully');
        
        // Reload activity
        loadRecentActivity();
      } catch (error) {
        console.error('Error deleting recommendation:', error);
        toast.error('Failed to delete recommendation');
      }
    }
  };

  // Handle recommendation save
  const handleSave = async (updatedRecommendation) => {
    if (!user) return;
    
    try {
      const isNew = !updatedRecommendation.id;
      const recommendationId = updatedRecommendation.id || uuidv4();
      
      // Prepare recommendation data
      const recommendationData = {
        ...updatedRecommendation,
        id: recommendationId,
        lastModified: new Date().toISOString(),
        modifiedBy: user.displayName || user.email
      };
      
      if (isNew) {
        recommendationData.date = new Date().toISOString();
        recommendationData.createdBy = user.displayName || user.email;
      }
      
      // Check if status changed to Completed and auto-hide
      const existingRecommendation = recommendations.find(rec => rec.id === recommendationId);
      const statusChangedToCompleted = existingRecommendation && 
                                      existingRecommendation.status !== 'Completed' && 
                                      recommendationData.status === 'Completed';
      
      if (isNew) {
        // Save new recommendation to Supabase
        const { error } = await supabase
          .from('ai_recommendations')
          .insert([{
            id: recommendationId,
            user_id: user.id,
            recommendation_text: recommendationData.recommendation,
            category: recommendationData.category,
            status: recommendationData.status,
            priority: recommendationData.priority,
            success_rating: recommendationData.successRating,
            source: recommendationData.source || 'User',
            created_by: recommendationData.createdBy,
            hidden: recommendationData.hidden || false
          }]);
        
        if (error) throw error;
      } else {
        // Update existing recommendation in Supabase
        const { error } = await supabase
          .from('ai_recommendations')
          .update({
            recommendation_text: recommendationData.recommendation,
            category: recommendationData.category,
            status: recommendationData.status,
            priority: recommendationData.priority,
            success_rating: recommendationData.successRating,
            source: recommendationData.source || 'User',
            created_by: recommendationData.createdBy,
            hidden: recommendationData.hidden || false
          })
          .eq('id', recommendationId)
          .eq('user_id', user.id);
        
        if (error) throw error;
      }
      
      // Add to activity log
      const { error: activityError } = await supabase
        .from('implementation_tracking')
        .insert([{
          user_id: user.id,
          feature_type: recommendationData.category,
          status: isNew ? 'created' : 'updated',
          notes: isNew 
            ? `Created new ${recommendationData.category.toLowerCase()}: "${recommendationData.recommendation.substring(0, 50)}..."`
            : `Updated ${recommendationData.category.toLowerCase()}: "${recommendationData.recommendation.substring(0, 50)}..."`
        }]);
      
      if (activityError) console.error('Error logging activity:', activityError);
      
      // Update state
      if (isNew) {
        setRecommendations(prev => [recommendationData, ...prev]);
      } else {
        setRecommendations(prev => 
          prev.map(rec => rec.id === recommendationId ? recommendationData : rec)
        );
      }
      
      // Auto-hide if status changed to Completed
      if (statusChangedToCompleted) {
        const newHiddenRecommendations = [...hiddenRecommendations, recommendationId];
        setHiddenRecommendations(newHiddenRecommendations);
        localStorage.setItem(`hidden_recommendations_${user.id}`, JSON.stringify(newHiddenRecommendations));
        toast.success('Recommendation completed and automatically hidden');
      } else {
        toast.success(`Recommendation ${isNew ? 'created' : 'updated'} successfully`);
      }
      
      // Close modal
      setShowEditModal(false);
      setCurrentRecommendation(null);
      setShowDetailModal(false);
      
      // Reload activity
      loadRecentActivity();
    } catch (error) {
      console.error('Error saving recommendation:', error);
      toast.error('Failed to save recommendation');
    }
  };

  // Handle recommendation hide/show
  const handleToggleHidden = (id) => {
    const newHiddenRecommendations = hiddenRecommendations.includes(id)
      ? hiddenRecommendations.filter(recId => recId !== id)
      : [...hiddenRecommendations, id];
    
    setHiddenRecommendations(newHiddenRecommendations);
    localStorage.setItem(`hidden_recommendations_${user.id}`, JSON.stringify(newHiddenRecommendations));
    
    toast.success(hiddenRecommendations.includes(id) 
      ? 'Recommendation unhidden' 
      : 'Recommendation hidden');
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

  // Handle view recommendation details
  const handleViewDetails = (recommendation) => {
    setSelectedRecommendation(recommendation);
    setShowDetailModal(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Enhanced Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                  Recommendation Tracker
                </h1>
                <p className="text-blue-100 text-lg mb-4">
                  Track, manage, and implement AI-powered recommendations
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <CheckSquare className="h-4 w-4 mr-2" />
                    {recommendations.length} Recommendations
                  </div>
                  <div className="flex items-center">
                    <Brain className="h-4 w-4 mr-2" />
                    AI-Powered Insights
                  </div>
                  <div className="flex items-center">
                    <Zap className="h-4 w-4 mr-2" />
                    Boost Performance
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() => setShowInsights(!showInsights)}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors"
                >
                  {showInsights ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      Hide Insights
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Show Insights
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => {
                    setCurrentRecommendation({
                      category: 'Recommendation',
                      recommendation: '',
                      status: 'Not Started',
                      priority: 'Medium',
                      successRating: 0
                    });
                    setShowEditModal(true);
                  }}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Recommendation
                </button>
                
                <button
                  onClick={() => importAIRecommendations()}
                  className="flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  Import from AI
                </button>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full"></div>
        </div>

        {/* Insights Section - Now Above Recommendations */}
        <AnimatePresence>
          {showInsights && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <RecommendationInsights recommendations={recommendations} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search recommendations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          
          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="Recommendation">Recommendations</option>
              <option value="Risk">Risks</option>
              <option value="Opportunity">Opportunities</option>
            </select>
            
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            
            <button
              onClick={() => setShowHidden(!showHidden)}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                showHidden 
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' 
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
              }`}
            >
              {showHidden ? <Eye className="h-5 w-5 mr-2" /> : <EyeOff className="h-5 w-5 mr-2" />}
              {showHidden ? 'Showing Hidden' : 'Show Hidden'}
            </button>
          </div>
        </div>

        {/* Recommendations Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center">
              <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Loading recommendations...</p>
            </div>
          </div>
        ) : filteredRecommendations.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
              <CheckSquare className="h-8 w-8 text-gray-500 dark:text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No recommendations found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {recommendations.length === 0 
                ? "You don't have any recommendations yet. Import from AI or create your first recommendation."
                : "No recommendations match your current filters."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setPriorityFilter('all');
                  setShowHidden(false);
                }}
                className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </button>
              <button
                onClick={() => {
                  setCurrentRecommendation({
                    category: 'Recommendation',
                    recommendation: '',
                    status: 'Not Started',
                    priority: 'Medium',
                    successRating: 0
                  });
                  setShowEditModal(true);
                }}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Recommendation
              </button>
              <button
                onClick={importAIRecommendations}
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Brain className="h-4 w-4 mr-2" />
                Import from AI
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecommendations.map((recommendation) => (
              <motion.div
                key={recommendation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="group cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                onClick={() => handleViewDetails(recommendation)}
              >
                <RecommendationCard
                  recommendation={recommendation}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Recent Activity - Moved below recommendations */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
              <Clock className="h-5 w-5 mr-2 text-blue-500" />
              Recent Activity
            </h2>
            <button
              onClick={() => setShowAllActivity(!showAllActivity)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              {showAllActivity ? 'Show Less' : 'View All'}
            </button>
          </div>
          
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No recent activity
            </div>
          ) : (
            <div className="space-y-4">
              {(showAllActivity ? recentActivity : recentActivity.slice(0, 6)).map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-start space-x-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className={`p-2 rounded-full flex-shrink-0 ${
                    activity.action === 'created' 
                      ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400' 
                      : activity.action === 'updated'
                      ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                  }`}>
                    {activity.action === 'created' && <Plus className="h-4 w-4" />}
                    {activity.action === 'updated' && <Edit className="h-4 w-4" />}
                    {activity.action === 'deleted' && <Trash2 className="h-4 w-4" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.user}
                      </p>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(activity.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {activity.details}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && currentRecommendation && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full"
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {currentRecommendation.id ? 'Edit Recommendation' : 'New Recommendation'}
              </h2>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={currentRecommendation.category}
                  onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  <option value="Recommendation">Recommendation</option>
                  <option value="Risk">Risk</option>
                  <option value="Opportunity">Opportunity</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Recommendation
                </label>
                <textarea
                  value={currentRecommendation.recommendation}
                  onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, recommendation: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    value={currentRecommendation.status}
                    onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <select
                    value={currentRecommendation.priority || 'Medium'}
                    onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Assignee
                  </label>
                  <input
                    type="text"
                    value={currentRecommendation.assignee || ''}
                    onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, assignee: e.target.value })}
                    placeholder="Assign to someone"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Target Completion Date
                  </label>
                  <input
                    type="date"
                    value={currentRecommendation.targetCompletionDate ? new Date(currentRecommendation.targetCompletionDate).toISOString().split('T')[0] : ''}
                    onChange={(e) => setCurrentRecommendation({ 
                      ...currentRecommendation, 
                      targetCompletionDate: e.target.value ? new Date(e.target.value).toISOString() : null 
                    })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Implementation Steps
                </label>
                <textarea
                  value={currentRecommendation.implementationSteps || ''}
                  onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, implementationSteps: e.target.value })}
                  rows={3}
                  placeholder="List the steps needed to implement this recommendation"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              
              {currentRecommendation.status === 'Completed' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Outcome
                    </label>
                    <textarea
                      value={currentRecommendation.outcome || ''}
                      onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, outcome: e.target.value })}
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
                          onClick={() => setCurrentRecommendation({ ...currentRecommendation, successRating: rating })}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              rating <= (currentRecommendation.successRating || 0)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Goal Achievement
                      </label>
                      <select
                        value={currentRecommendation.goalAchieved || 'Not Applicable'}
                        onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, goalAchieved: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      >
                        <option value="Pass">Pass</option>
                        <option value="Fail">Fail</option>
                        <option value="Partial">Partial</option>
                        <option value="Not Applicable">Not Applicable</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Time to Implement (days)
                      </label>
                      <input
                        type="number"
                        value={currentRecommendation.timeToImplement || ''}
                        onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, timeToImplement: e.target.value })}
                        min="0"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Notes
                </label>
                <textarea
                  value={currentRecommendation.notes || ''}
                  onChange={(e) => setCurrentRecommendation({ ...currentRecommendation, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional notes"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSave(currentRecommendation)}
                className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedRecommendation && (
          <RecommendationDetailModal
            recommendation={selectedRecommendation}
            onClose={() => setShowDetailModal(false)}
            onSave={handleSave}
            onDelete={handleDelete}
            onToggleHidden={handleToggleHidden}
            isHidden={hiddenRecommendations.includes(selectedRecommendation.id)}
          />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default RecommendationTracker;