// Sentiment Analysis Service
// Advanced sentiment analysis for customer feedback and reviews

import { createSentimentResult, createOverallSentiment, createAIServiceError, AI_CONSTANTS } from './types.js';
import { aiCache } from './cache.js';
import { aiPerformanceMonitor } from './performanceMonitor.js';

/**
 * UUID generation utility with browser compatibility
 */
const generateUUID = () => {
  // Check if crypto.randomUUID is available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * Sentiment Analysis Service for customer feedback analysis
 * Implements specialized sentiment analysis models for business insights
 */
export class SentimentAnalysisService {
  constructor() {
    this.isInitialized = false;
    this.model = null;
    this.config = {
      modelId: 'sentiment-analysis-v1',
      threshold: 0.5,
      batchSize: 50,
      language: 'en',
      includeEmotions: true,
      includeAspects: true
    };
    this.lastError = null;
    this.emotionLabels = ['joy', 'anger', 'fear', 'sadness', 'surprise', 'disgust', 'trust', 'anticipation'];
    this.aspectLabels = ['product', 'service', 'price', 'delivery', 'quality', 'support'];
  }

  /**
   * Initialize the sentiment analysis model
   */
  async initialize(config = {}) {
    try {
      this.config = { ...this.config, ...config };
      
      // In a real implementation, this would load the actual sentiment model
      // For now, we'll simulate the initialization
      await this.simulateModelLoading();
      
      this.isInitialized = true;
      console.log('Sentiment Analysis service initialized successfully');
      
      return { success: true, modelId: this.config.modelId };
    } catch (error) {
      this.lastError = createAIServiceError('INITIALIZATION_ERROR', error.message);
      throw this.lastError;
    }
  }

  /**
   * Simulate model loading (replace with actual model loading in production)
   */
  async simulateModelLoading() {
    // Simulate loading time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
    
    // Simulate occasional loading failures
    if (Math.random() < 0.02) {
      throw new Error('Failed to load sentiment analysis model');
    }
    
    this.model = {
      name: 'sentiment-analysis',
      version: '1.0.0',
      loaded: true,
      language: this.config.language,
      capabilities: ['sentiment', 'emotion', 'aspect']
    };
  }

  /**
   * Analyze sentiment of a single text
   */
  async analyzeSentiment(text, options = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'Sentiment Analysis service not initialized');
    }

    if (!text || typeof text !== 'string') {
      throw createAIServiceError('INVALID_INPUT', 'Text input is required and must be a string');
    }

    const cacheKey = `sentiment_single_${this.hashText(text)}_${JSON.stringify(options)}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'sentiment',
      async () => {
        try {
          const result = await this.performSentimentAnalysis(text, options);
          aiCache.set(cacheKey, result, AI_CONSTANTS.CACHE_TTL.SENTIMENT);
          return result;
        } catch (error) {
          throw createAIServiceError('SENTIMENT_ANALYSIS_ERROR', error.message);
        }
      },
      'single_sentiment'
    );
  }

  /**
   * Analyze sentiment of multiple texts in batch
   */
  async analyzeBatchSentiment(texts, options = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'Sentiment Analysis service not initialized');
    }

    if (!Array.isArray(texts) || texts.length === 0) {
      throw createAIServiceError('INVALID_INPUT', 'Texts input must be a non-empty array');
    }

    const cacheKey = `sentiment_batch_${this.hashTexts(texts)}_${JSON.stringify(options)}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'sentiment',
      async () => {
        try {
          const results = await this.performBatchSentimentAnalysis(texts, options);
          aiCache.set(cacheKey, results, AI_CONSTANTS.CACHE_TTL.SENTIMENT);
          return results;
        } catch (error) {
          throw createAIServiceError('BATCH_SENTIMENT_ERROR', error.message);
        }
      },
      'batch_sentiment'
    );
  }

  /**
   * Analyze customer reviews with detailed insights
   */
  async analyzeCustomerReviews(reviews, options = {}) {
    if (!this.isInitialized) {
      throw createAIServiceError('NOT_INITIALIZED', 'Sentiment Analysis service not initialized');
    }

    if (!Array.isArray(reviews) || reviews.length === 0) {
      throw createAIServiceError('INVALID_INPUT', 'Reviews input must be a non-empty array');
    }

    const cacheKey = `sentiment_reviews_${this.hashReviews(reviews)}_${JSON.stringify(options)}`;
    const cached = aiCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    return await aiPerformanceMonitor.trackModelPerformance(
      'sentiment',
      async () => {
        try {
          const analysis = await this.performReviewAnalysis(reviews, options);
          aiCache.set(cacheKey, analysis, AI_CONSTANTS.CACHE_TTL.SENTIMENT);
          return analysis;
        } catch (error) {
          throw createAIServiceError('REVIEW_ANALYSIS_ERROR', error.message);
        }
      },
      'review_analysis'
    );
  }

  /**
   * Core sentiment analysis logic
   */
  async performSentimentAnalysis(text, options = {}) {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

    const {
      includeEmotions = this.config.includeEmotions,
      includeAspects = this.config.includeAspects,
      includeConfidence = true
    } = options;

    // Basic sentiment analysis
    const sentiment = this.calculateBasicSentiment(text);
    
    // Emotion analysis
    const emotions = includeEmotions ? this.analyzeEmotions(text) : null;
    
    // Aspect-based sentiment
    const aspects = includeAspects ? this.analyzeAspects(text) : null;
    
    // Calculate overall confidence
    const confidence = includeConfidence ? this.calculateConfidence(text, sentiment) : null;

    return createSentimentResult(
      sentiment.label,
      sentiment.score,
      confidence,
      emotions,
      aspects,
      {
        textLength: text.length,
        wordCount: text.split(/\s+/).length,
        language: this.detectLanguage(text),
        model: this.config.modelId
      }
    );
  }

  /**
   * Perform batch sentiment analysis
   */
  async performBatchSentimentAnalysis(texts, options = {}) {
    const batchSize = options.batchSize || this.config.batchSize;
    const results = [];

    // Process in batches to avoid overwhelming the system
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      
      // Simulate batch processing time
      await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
      
      const batchResults = await Promise.all(
        batch.map(text => this.performSentimentAnalysis(text, options))
      );
      
      results.push(...batchResults);
    }

    // Calculate overall statistics
    const overall = this.calculateOverallSentiment(results);

    return {
      results,
      overall,
      statistics: this.calculateBatchStatistics(results),
      metadata: {
        totalTexts: texts.length,
        batchSize,
        processingTime: Date.now(),
        model: this.config.modelId
      }
    };
  }

  /**
   * Perform detailed review analysis
   */
  async performReviewAnalysis(reviews, options = {}) {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));

    const sentimentResults = [];
    const aspectAnalysis = {};
    const emotionTrends = {};
    const ratingCorrelation = {};

    // Analyze each review
    for (const review of reviews) {
      const text = review.text || review.comment || review.content || '';
      const rating = review.rating || review.score || null;
      
      if (!text) continue;

      const sentiment = await this.performSentimentAnalysis(text, options);
      sentimentResults.push({
        ...sentiment,
        rating,
        reviewId: review.id || generateUUID(),
        date: review.date || new Date().toISOString()
      });

      // Aggregate aspect analysis
      if (sentiment.aspects) {
        sentiment.aspects.forEach(aspect => {
          if (!aspectAnalysis[aspect.aspect]) {
            aspectAnalysis[aspect.aspect] = {
              count: 0,
              totalSentiment: 0,
              sentiments: []
            };
          }
          aspectAnalysis[aspect.aspect].count++;
          aspectAnalysis[aspect.aspect].totalSentiment += aspect.sentiment;
          aspectAnalysis[aspect.aspect].sentiments.push(aspect.sentiment);
        });
      }

      // Track emotion trends
      if (sentiment.emotions) {
        sentiment.emotions.forEach(emotion => {
          if (!emotionTrends[emotion.emotion]) {
            emotionTrends[emotion.emotion] = [];
          }
          emotionTrends[emotion.emotion].push(emotion.intensity);
        });
      }

      // Rating correlation
      if (rating !== null) {
        const sentimentScore = sentiment.score;
        if (!ratingCorrelation[rating]) {
          ratingCorrelation[rating] = [];
        }
        ratingCorrelation[rating].push(sentimentScore);
      }
    }

    // Calculate overall sentiment
    const overall = this.calculateOverallSentiment(sentimentResults);

    // Process aspect analysis
    const processedAspects = Object.keys(aspectAnalysis).map(aspect => ({
      aspect,
      count: aspectAnalysis[aspect].count,
      averageSentiment: aspectAnalysis[aspect].totalSentiment / aspectAnalysis[aspect].count,
      sentimentDistribution: this.calculateSentimentDistribution(aspectAnalysis[aspect].sentiments)
    })).sort((a, b) => b.count - a.count);

    // Process emotion trends
    const processedEmotions = Object.keys(emotionTrends).map(emotion => ({
      emotion,
      averageIntensity: emotionTrends[emotion].reduce((sum, val) => sum + val, 0) / emotionTrends[emotion].length,
      frequency: emotionTrends[emotion].length,
      trend: this.calculateEmotionTrend(emotionTrends[emotion])
    })).sort((a, b) => b.averageIntensity - a.averageIntensity);

    // Calculate rating correlation
    const correlationAnalysis = this.calculateRatingCorrelation(ratingCorrelation);

    return {
      overall,
      sentimentResults,
      aspectAnalysis: processedAspects,
      emotionAnalysis: processedEmotions,
      ratingCorrelation: correlationAnalysis,
      insights: this.generateReviewInsights(overall, processedAspects, processedEmotions),
      metadata: {
        totalReviews: reviews.length,
        analyzedReviews: sentimentResults.length,
        processingTime: Date.now(),
        model: this.config.modelId
      }
    };
  }

  /**
   * Calculate basic sentiment using keyword analysis
   */
  calculateBasicSentiment(text) {
    const lowerText = text.toLowerCase();
    
    // Positive keywords with weights
    const positiveKeywords = {
      'excellent': 3, 'amazing': 3, 'outstanding': 3, 'fantastic': 3,
      'great': 2, 'good': 2, 'wonderful': 2, 'awesome': 2, 'perfect': 2,
      'love': 2, 'like': 1, 'nice': 1, 'happy': 1, 'satisfied': 1,
      'recommend': 2, 'impressed': 2, 'pleased': 1, 'enjoy': 1
    };

    // Negative keywords with weights
    const negativeKeywords = {
      'terrible': -3, 'awful': -3, 'horrible': -3, 'worst': -3,
      'bad': -2, 'poor': -2, 'disappointing': -2, 'useless': -2,
      'hate': -2, 'dislike': -1, 'problem': -1, 'issue': -1,
      'broken': -2, 'defective': -2, 'waste': -2, 'regret': -2
    };

    let score = 0;
    let matchCount = 0;

    // Count positive keywords
    Object.keys(positiveKeywords).forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      const matches = (lowerText.match(regex) || []).length;
      score += matches * positiveKeywords[keyword];
      matchCount += matches;
    });

    // Count negative keywords
    Object.keys(negativeKeywords).forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      const matches = (lowerText.match(regex) || []).length;
      score += matches * negativeKeywords[keyword];
      matchCount += matches;
    });

    // Normalize score
    const normalizedScore = matchCount > 0 ? Math.max(-1, Math.min(1, score / matchCount)) : 0;
    
    // Determine label
    let label = 'neutral';
    if (normalizedScore > 0.1) label = 'positive';
    else if (normalizedScore < -0.1) label = 'negative';

    return {
      score: normalizedScore,
      label,
      matchCount
    };
  }

  /**
   * Analyze emotions in text
   */
  analyzeEmotions(text) {
    const lowerText = text.toLowerCase();
    const emotions = [];

    // Emotion keyword mappings
    const emotionKeywords = {
      joy: ['happy', 'joy', 'excited', 'delighted', 'pleased', 'cheerful', 'elated'],
      anger: ['angry', 'mad', 'furious', 'annoyed', 'irritated', 'frustrated'],
      fear: ['scared', 'afraid', 'worried', 'anxious', 'nervous', 'concerned'],
      sadness: ['sad', 'disappointed', 'upset', 'depressed', 'unhappy', 'miserable'],
      surprise: ['surprised', 'shocked', 'amazed', 'astonished', 'unexpected'],
      disgust: ['disgusted', 'revolted', 'appalled', 'repulsed', 'sickened'],
      trust: ['trust', 'confident', 'reliable', 'dependable', 'secure'],
      anticipation: ['excited', 'eager', 'looking forward', 'anticipating', 'hopeful']
    };

    Object.keys(emotionKeywords).forEach(emotion => {
      let intensity = 0;
      let matchCount = 0;

      emotionKeywords[emotion].forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = (lowerText.match(regex) || []).length;
        intensity += matches;
        matchCount += matches;
      });

      if (intensity > 0) {
        emotions.push({
          emotion,
          intensity: Math.min(1, intensity * 0.3), // Normalize to 0-1
          confidence: Math.min(1, matchCount * 0.2)
        });
      }
    });

    return emotions.sort((a, b) => b.intensity - a.intensity);
  }

  /**
   * Analyze aspects mentioned in text
   */
  analyzeAspects(text) {
    const lowerText = text.toLowerCase();
    const aspects = [];

    // Aspect keyword mappings
    const aspectKeywords = {
      product: ['product', 'item', 'goods', 'merchandise', 'quality'],
      service: ['service', 'support', 'help', 'assistance', 'staff', 'team'],
      price: ['price', 'cost', 'expensive', 'cheap', 'affordable', 'value', 'money'],
      delivery: ['delivery', 'shipping', 'fast', 'slow', 'quick', 'arrived', 'package'],
      quality: ['quality', 'durable', 'sturdy', 'flimsy', 'well-made', 'craftsmanship'],
      support: ['support', 'customer service', 'help', 'response', 'communication']
    };

    Object.keys(aspectKeywords).forEach(aspect => {
      let mentions = 0;
      let sentimentContext = 0;

      aspectKeywords[aspect].forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = lowerText.match(regex);
        
        if (matches) {
          mentions += matches.length;
          
          // Analyze sentiment around the keyword
          matches.forEach(match => {
            const index = lowerText.indexOf(match.toLowerCase());
            const contextStart = Math.max(0, index - 50);
            const contextEnd = Math.min(lowerText.length, index + match.length + 50);
            const context = lowerText.substring(contextStart, contextEnd);
            
            const contextSentiment = this.calculateBasicSentiment(context);
            sentimentContext += contextSentiment.score;
          });
        }
      });

      if (mentions > 0) {
        aspects.push({
          aspect,
          mentions,
          sentiment: sentimentContext / mentions,
          confidence: Math.min(1, mentions * 0.3)
        });
      }
    });

    return aspects.sort((a, b) => b.mentions - a.mentions);
  }

  /**
   * Calculate confidence score
   */
  calculateConfidence(text, sentiment) {
    const factors = {
      textLength: Math.min(1, text.length / 100), // Longer text = higher confidence
      keywordMatches: Math.min(1, sentiment.matchCount * 0.2), // More matches = higher confidence
      clarity: this.calculateTextClarity(text)
    };

    const avgConfidence = Object.values(factors).reduce((sum, val) => sum + val, 0) / Object.keys(factors).length;
    return Math.round(avgConfidence * 100) / 100;
  }

  /**
   * Calculate text clarity (simple heuristic)
   */
  calculateTextClarity(text) {
    const words = text.split(/\s+/).length;
    const sentences = text.split(/[.!?]+/).length;
    const avgWordsPerSentence = words / sentences;
    
    // Optimal range is 10-20 words per sentence
    if (avgWordsPerSentence >= 10 && avgWordsPerSentence <= 20) {
      return 1;
    } else if (avgWordsPerSentence >= 5 && avgWordsPerSentence <= 30) {
      return 0.7;
    } else {
      return 0.4;
    }
  }

  /**
   * Detect language (simple heuristic)
   */
  detectLanguage(text) {
    // Simple English detection - in production, use proper language detection
    const englishWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const lowerText = text.toLowerCase();
    const englishMatches = englishWords.filter(word => lowerText.includes(word)).length;
    
    return englishMatches >= 2 ? 'en' : 'unknown';
  }

  /**
   * Calculate overall sentiment from multiple results
   */
  calculateOverallSentiment(results) {
    if (results.length === 0) {
      return createOverallSentiment('neutral', 0, 0, {});
    }

    const scores = results.map(r => r.score);
    const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    
    const distribution = {
      positive: results.filter(r => r.label === 'positive').length,
      negative: results.filter(r => r.label === 'negative').length,
      neutral: results.filter(r => r.label === 'neutral').length
    };

    const avgConfidence = results.reduce((sum, r) => sum + (r.confidence || 0), 0) / results.length;

    let overallLabel = 'neutral';
    if (avgScore > 0.1) overallLabel = 'positive';
    else if (avgScore < -0.1) overallLabel = 'negative';

    return createOverallSentiment(overallLabel, avgScore, avgConfidence, distribution);
  }

  /**
   * Calculate batch statistics
   */
  calculateBatchStatistics(results) {
    const totalResults = results.length;
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / totalResults;
    const avgConfidence = results.reduce((sum, r) => sum + (r.confidence || 0), 0) / totalResults;
    
    const scoreDistribution = {
      veryPositive: results.filter(r => r.score > 0.5).length,
      positive: results.filter(r => r.score > 0.1 && r.score <= 0.5).length,
      neutral: results.filter(r => r.score >= -0.1 && r.score <= 0.1).length,
      negative: results.filter(r => r.score >= -0.5 && r.score < -0.1).length,
      veryNegative: results.filter(r => r.score < -0.5).length
    };

    return {
      totalResults,
      avgScore: Math.round(avgScore * 1000) / 1000,
      avgConfidence: Math.round(avgConfidence * 1000) / 1000,
      scoreDistribution,
      processingTime: Date.now()
    };
  }

  /**
   * Calculate sentiment distribution for aspects
   */
  calculateSentimentDistribution(sentiments) {
    const total = sentiments.length;
    return {
      positive: sentiments.filter(s => s > 0.1).length / total,
      negative: sentiments.filter(s => s < -0.1).length / total,
      neutral: sentiments.filter(s => s >= -0.1 && s <= 0.1).length / total
    };
  }

  /**
   * Calculate emotion trend
   */
  calculateEmotionTrend(intensities) {
    if (intensities.length < 2) return 'stable';
    
    const firstHalf = intensities.slice(0, Math.floor(intensities.length / 2));
    const secondHalf = intensities.slice(Math.floor(intensities.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    
    const change = (secondAvg - firstAvg) / firstAvg;
    
    if (change > 0.1) return 'increasing';
    if (change < -0.1) return 'decreasing';
    return 'stable';
  }

  /**
   * Calculate rating correlation
   */
  calculateRatingCorrelation(ratingCorrelation) {
    const correlations = {};
    
    Object.keys(ratingCorrelation).forEach(rating => {
      const sentiments = ratingCorrelation[rating];
      const avgSentiment = sentiments.reduce((sum, val) => sum + val, 0) / sentiments.length;
      
      correlations[rating] = {
        count: sentiments.length,
        avgSentiment: Math.round(avgSentiment * 1000) / 1000,
        consistency: this.calculateConsistency(sentiments)
      };
    });

    return correlations;
  }

  /**
   * Calculate consistency of sentiment scores
   */
  calculateConsistency(scores) {
    const mean = scores.reduce((sum, val) => sum + val, 0) / scores.length;
    const variance = scores.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    
    // Lower standard deviation = higher consistency
    return Math.max(0, 1 - stdDev);
  }

  /**
   * Generate insights from review analysis
   */
  generateReviewInsights(overall, aspects, emotions) {
    const insights = [];

    // Overall sentiment insight
    if (overall.score > 0.3) {
      insights.push({
        type: 'positive',
        title: 'Strong Positive Sentiment',
        description: `Customer sentiment is strongly positive with an average score of ${overall.score.toFixed(2)}`,
        recommendation: 'Leverage positive feedback in marketing and continue current strategies'
      });
    } else if (overall.score < -0.3) {
      insights.push({
        type: 'negative',
        title: 'Concerning Negative Sentiment',
        description: `Customer sentiment is concerning with an average score of ${overall.score.toFixed(2)}`,
        recommendation: 'Immediate action needed to address customer concerns and improve satisfaction'
      });
    }

    // Aspect insights
    aspects.slice(0, 3).forEach(aspect => {
      if (aspect.averageSentiment < -0.3) {
        insights.push({
          type: 'warning',
          title: `${aspect.aspect} Issues Detected`,
          description: `${aspect.aspect} has negative sentiment (${aspect.averageSentiment.toFixed(2)}) mentioned in ${aspect.count} reviews`,
          recommendation: `Focus on improving ${aspect.aspect} to enhance customer satisfaction`
        });
      } else if (aspect.averageSentiment > 0.3) {
        insights.push({
          type: 'positive',
          title: `${aspect.aspect} Strength`,
          description: `${aspect.aspect} receives positive feedback (${aspect.averageSentiment.toFixed(2)}) in ${aspect.count} reviews`,
          recommendation: `Highlight ${aspect.aspect} as a competitive advantage in marketing`
        });
      }
    });

    return insights;
  }

  /**
   * Hash text for caching
   */
  hashText(text) {
    return text.substring(0, 50).replace(/\s+/g, '_');
  }

  /**
   * Hash multiple texts for caching
   */
  hashTexts(texts) {
    return texts.slice(0, 3).map(t => t.substring(0, 20)).join('_');
  }

  /**
   * Hash reviews for caching
   */
  hashReviews(reviews) {
    return reviews.slice(0, 3).map(r => (r.text || r.comment || '').substring(0, 20)).join('_');
  }

  /**
   * Get model status and health
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      modelLoaded: this.model !== null,
      lastError: this.lastError,
      config: this.config,
      model: this.model
    };
  }

  /**
   * Update model configuration
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    return this.config;
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    this.model = null;
    this.isInitialized = false;
    this.lastError = null;
  }
}

// Create singleton instance
export const sentimentAnalysisService = new SentimentAnalysisService();