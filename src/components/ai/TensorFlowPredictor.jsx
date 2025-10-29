import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Brain, TrendingUp, AlertCircle } from 'lucide-react';
import { tensorFlowModelManager } from '@/services/ai/tensorflowModels';

const TensorFlowPredictor = ({ onPredictionUpdate }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [modelStatus, setModelStatus] = useState(null);
  const [error, setError] = useState(null);
  const [memoryInfo, setMemoryInfo] = useState(null);

  // Initialize TensorFlow.js
  useEffect(() => {
    const initializeTensorFlow = async () => {
      try {
        setError(null);
        const initResult = await tensorFlowModelManager.initialize();
        setIsInitialized(true);
        setModelStatus(initResult);
        setMemoryInfo(initResult.memory);
        console.log('TensorFlow.js initialized:', initResult);
      } catch (err) {
        console.error('Failed to initialize TensorFlow.js:', err);
        setError('Failed to initialize TensorFlow.js: ' + err.message);
      }
    };

    initializeTensorFlow();
  }, []);

  // Generate mock revenue data for training
  const generateMockRevenueData = useCallback(() => {
    const data = [];
    const baseRevenue = 10000;
    const trend = 50; // Growing trend
    const seasonality = 2000; // Seasonal variation
    
    for (let i = 0; i < 90; i++) { // 90 days of data
      const seasonal = Math.sin((i / 30) * Math.PI) * seasonality;
      const noise = (Math.random() - 0.5) * 1000;
      const value = baseRevenue + (i * trend) + seasonal + noise;
      
      data.push({
        date: new Date(Date.now() - (89 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        value: Math.max(0, value)
      });
    }
    
    return data;
  }, []);

  // Train the revenue forecasting model
  const trainModel = useCallback(async () => {
    if (!isInitialized) {
      setError('TensorFlow.js not initialized');
      return;
    }

    setIsTraining(true);
    setError(null);

    try {
      const trainingData = generateMockRevenueData();
      console.log('Training with data:', trainingData.length, 'points');

      const result = await tensorFlowModelManager.trainRevenueModel(trainingData, {
        epochs: 30,
        lookBack: 14,
        batchSize: 16,
        validationSplit: 0.2
      });

      console.log('Model trained successfully:', result);
      setModelStatus(prev => ({
        ...prev,
        modelTrained: true,
        trainingResult: result
      }));

      // Update memory info
      setMemoryInfo(tensorFlowModelManager.getMemoryInfo());

    } catch (err) {
      console.error('Training failed:', err);
      setError('Training failed: ' + err.message);
    } finally {
      setIsTraining(false);
    }
  }, [isInitialized, generateMockRevenueData]);

  // Generate predictions
  const generatePredictions = useCallback(async (daysToPredict = 7) => {
    if (!isInitialized) {
      setError('TensorFlow.js not initialized');
      return;
    }

    setIsPredicting(true);
    setError(null);

    try {
      const recentData = generateMockRevenueData();
      console.log('Generating predictions for', daysToPredict, 'days');

      const result = await tensorFlowModelManager.predictRevenue(recentData, daysToPredict);
      
      // Format predictions with dates
      const formattedPredictions = result.predictions.map((value, index) => ({
        date: new Date(Date.now() + (index + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        value: Math.round(value),
        confidence: result.confidence
      }));

      setPredictions(formattedPredictions);
      
      // Call parent callback if provided
      if (onPredictionUpdate) {
        onPredictionUpdate(formattedPredictions);
      }

      console.log('Predictions generated:', formattedPredictions);

      // Update memory info
      setMemoryInfo(tensorFlowModelManager.getMemoryInfo());

    } catch (err) {
      console.error('Prediction failed:', err);
      setError('Prediction failed: ' + err.message);
    } finally {
      setIsPredicting(false);
    }
  }, [isInitialized, generateMockRevenueData, onPredictionUpdate]);

  // Get status badge color
  const getStatusBadgeVariant = () => {
    if (error) return 'destructive';
    if (!isInitialized) return 'secondary';
    if (modelStatus?.modelTrained) return 'default';
    return 'outline';
  };

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          TensorFlow.js Revenue Predictor
          <Badge variant={getStatusBadgeVariant()}>
            {error ? 'Error' : 
             !isInitialized ? 'Initializing' :
             modelStatus?.modelTrained ? 'Ready' : 'Not Trained'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Information */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-medium">TensorFlow Status</h4>
            <div className="text-sm text-muted-foreground">
              <div>Backend: {modelStatus?.backend || 'Unknown'}</div>
              <div>Version: {modelStatus?.version || 'Unknown'}</div>
              <div>Initialized: {isInitialized ? 'Yes' : 'No'}</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Memory Usage</h4>
            <div className="text-sm text-muted-foreground">
              <div>Tensors: {memoryInfo?.numTensors || 0}</div>
              <div>Bytes: {memoryInfo?.numBytes ? (memoryInfo.numBytes / 1024 / 1024).toFixed(2) + ' MB' : '0 MB'}</div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium">Model Status</h4>
            <div className="text-sm text-muted-foreground">
              <div>Trained: {modelStatus?.modelTrained ? 'Yes' : 'No'}</div>
              {modelStatus?.trainingResult && (
                <div>Loss: {modelStatus.trainingResult.metadata?.performance?.finalLoss?.toFixed(4) || 'N/A'}</div>
              )}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm text-destructive">{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={trainModel}
            disabled={!isInitialized || isTraining}
            variant="outline"
          >
            {isTraining ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Training Model...
              </>
            ) : (
              'Train LSTM Model'
            )}
          </Button>

          <Button
            onClick={() => generatePredictions(7)}
            disabled={!isInitialized || !modelStatus?.modelTrained || isPredicting}
            variant="default"
          >
            {isPredicting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Predicting...
              </>
            ) : (
              <>
                <TrendingUp className="mr-2 h-4 w-4" />
                Generate 7-Day Forecast
              </>
            )}
          </Button>
        </div>

        {/* Predictions Display */}
        {predictions.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Revenue Predictions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {predictions.map((prediction, index) => (
                <div
                  key={index}
                  className="p-3 border rounded-md bg-muted/50"
                >
                  <div className="text-sm font-medium">{prediction.date}</div>
                  <div className="text-lg font-bold text-primary">
                    {formatCurrency(prediction.value)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Confidence: {(prediction.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
            
            <div className="text-sm text-muted-foreground">
              Total 7-day forecast: {formatCurrency(predictions.reduce((sum, p) => sum + p.value, 0))}
            </div>
          </div>
        )}

        {/* Instructions */}
        {!modelStatus?.modelTrained && !error && (
          <div className="p-3 bg-muted/50 border rounded-md">
            <p className="text-sm text-muted-foreground">
              Click "Train LSTM Model" to train a neural network on mock revenue data, 
              then generate predictions using the trained model.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TensorFlowPredictor;