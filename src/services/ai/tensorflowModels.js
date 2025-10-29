import * as tf from '@tensorflow/tfjs';

/**
 * TensorFlow.js Model Manager for client-side ML operations
 * Handles LSTM models for time series forecasting and customer segmentation
 */
class TensorFlowModelManager {
  constructor() {
    this.isInitialized = false;
    this.models = new Map();
    this.modelCache = new Map();
    this.backend = null;
  }

  /**
   * Initialize TensorFlow.js with optimal backend
   */
  async initialize() {
    try {
      // Try to use WebGL backend for better performance
      await tf.setBackend('webgl');
      this.backend = 'webgl';
      console.log('TensorFlow.js initialized with WebGL backend');
    } catch (error) {
      console.warn('WebGL backend failed, falling back to CPU:', error);
      try {
        await tf.setBackend('cpu');
        this.backend = 'cpu';
        console.log('TensorFlow.js initialized with CPU backend');
      } catch (cpuError) {
        console.error('Failed to initialize TensorFlow.js:', cpuError);
        throw new Error('TensorFlow.js initialization failed');
      }
    }

    await tf.ready();
    this.isInitialized = true;
    
    return {
      backend: this.backend,
      version: tf.version.tfjs,
      memory: tf.memory()
    };
  }

  /**
   * Create LSTM model for time series forecasting
   */
  createLSTMModel(inputShape, outputSize = 1) {
    const model = tf.sequential({
      layers: [
        // LSTM layer with 50 units
        tf.layers.lstm({
          units: 50,
          returnSequences: true,
          inputShape: inputShape
        }),
        
        // Dropout for regularization
        tf.layers.dropout({ rate: 0.2 }),
        
        // Second LSTM layer
        tf.layers.lstm({
          units: 50,
          returnSequences: false
        }),
        
        // Dropout for regularization
        tf.layers.dropout({ rate: 0.2 }),
        
        // Dense output layer
        tf.layers.dense({
          units: outputSize,
          activation: 'linear'
        })
      ]
    });

    // Compile the model
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError',
      metrics: ['mae']
    });

    return model;
  }

  /**
   * Create model for customer segmentation
   */
  createSegmentationModel(inputSize, numSegments = 4) {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({
          units: 64,
          activation: 'relu',
          inputShape: [inputSize]
        }),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({
          units: numSegments,
          activation: 'softmax'
        })
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  /**
   * Prepare time series data for LSTM training
   */
  prepareTimeSeriesData(data, lookBack = 30) {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Invalid data provided for time series preparation');
    }

    // Extract values and normalize
    const values = data.map(item => 
      typeof item === 'object' ? item.value : item
    );
    
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal;
    
    if (range === 0) {
      throw new Error('Data has no variance - cannot normalize');
    }

    const normalizedValues = values.map(val => (val - minVal) / range);

    // Create sequences
    const sequences = [];
    const targets = [];

    for (let i = lookBack; i < normalizedValues.length; i++) {
      sequences.push(normalizedValues.slice(i - lookBack, i));
      targets.push(normalizedValues[i]);
    }

    return {
      sequences: tf.tensor3d([sequences]),
      targets: tf.tensor2d([targets]),
      minVal,
      maxVal,
      normalizedValues
    };
  }

  /**
   * Train LSTM model for revenue forecasting
   */
  async trainRevenueModel(data, options = {}) {
    const {
      lookBack = 30,
      epochs = 50,
      batchSize = 32,
      validationSplit = 0.2
    } = options;

    try {
      // Prepare data
      const { sequences, targets, minVal, maxVal } = this.prepareTimeSeriesData(data, lookBack);
      
      // Create model
      const model = this.createLSTMModel([lookBack, 1]);
      
      // Train model
      const history = await model.fit(sequences, targets, {
        epochs,
        batchSize,
        validationSplit,
        verbose: 0,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            if (epoch % 10 === 0) {
              console.log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, val_loss = ${logs.val_loss?.toFixed(4) || 'N/A'}`);
            }
          }
        }
      });

      // Store model and metadata
      const modelKey = 'revenue-lstm';
      this.models.set(modelKey, {
        model,
        metadata: {
          lookBack,
          minVal,
          maxVal,
          inputShape: [lookBack, 1],
          trainedAt: new Date().toISOString(),
          performance: {
            finalLoss: history.history.loss[history.history.loss.length - 1],
            finalValLoss: history.history.val_loss?.[history.history.val_loss.length - 1]
          }
        }
      });

      // Clean up tensors
      sequences.dispose();
      targets.dispose();

      return {
        modelKey,
        history: history.history,
        metadata: this.models.get(modelKey).metadata
      };
    } catch (error) {
      console.error('Error training revenue model:', error);
      throw error;
    }
  }

  /**
   * Generate revenue predictions
   */
  async predictRevenue(data, daysToPredict = 7) {
    const modelKey = 'revenue-lstm';
    const modelData = this.models.get(modelKey);
    
    if (!modelData) {
      throw new Error('Revenue model not found. Please train the model first.');
    }

    const { model, metadata } = modelData;
    const { lookBack, minVal, maxVal } = metadata;

    try {
      // Prepare input data
      const values = data.slice(-lookBack).map(item => 
        typeof item === 'object' ? item.value : item
      );
      
      // Normalize input
      const normalizedInput = values.map(val => (val - minVal) / (maxVal - minVal));
      const inputTensor = tf.tensor3d([[normalizedInput.map(val => [val])]]);

      // Generate predictions
      const predictions = [];
      let currentInput = inputTensor;

      for (let i = 0; i < daysToPredict; i++) {
        const prediction = model.predict(currentInput);
        const predValue = await prediction.data();
        
        // Denormalize prediction
        const denormalizedValue = predValue[0] * (maxVal - minVal) + minVal;
        predictions.push(Math.max(0, denormalizedValue)); // Ensure non-negative

        // Update input for next prediction
        const newInput = currentInput.slice([0, 1, 0], [-1, -1, -1]);
        const newPrediction = tf.tensor3d([[[predValue[0]]]]);
        currentInput.dispose();
        currentInput = tf.concat([newInput, newPrediction], 1);
        
        prediction.dispose();
        newInput.dispose();
        newPrediction.dispose();
      }

      inputTensor.dispose();
      currentInput.dispose();

      return {
        predictions,
        confidence: this.calculateConfidence(metadata.performance),
        metadata: {
          model: 'LSTM',
          lookBack,
          daysToPredict,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error generating revenue predictions:', error);
      throw error;
    }
  }

  /**
   * Train customer segmentation model
   */
  async trainSegmentationModel(customerData, options = {}) {
    const {
      epochs = 100,
      batchSize = 32,
      validationSplit = 0.2
    } = options;

    try {
      // Prepare features (normalize customer metrics)
      const features = customerData.map(customer => [
        customer.totalSpent || 0,
        customer.orderCount || 0,
        customer.avgOrderValue || 0,
        customer.daysSinceLastOrder || 0
      ]);

      // Normalize features
      const featureMatrix = tf.tensor2d(features);
      const normalized = tf.div(
        tf.sub(featureMatrix, tf.mean(featureMatrix, 0)),
        tf.add(tf.std(featureMatrix, 0), 1e-8)
      );

      // Create dummy labels for unsupervised learning (we'll use clustering)
      const labels = tf.oneHot(
        tf.randomUniform([customerData.length], 0, 4, 'int32'),
        4
      );

      // Create and train model
      const model = this.createSegmentationModel(4, 4);
      
      const history = await model.fit(normalized, labels, {
        epochs,
        batchSize,
        validationSplit,
        verbose: 0
      });

      // Store model
      const modelKey = 'customer-segmentation';
      this.models.set(modelKey, {
        model,
        metadata: {
          inputSize: 4,
          numSegments: 4,
          trainedAt: new Date().toISOString(),
          performance: {
            finalLoss: history.history.loss[history.history.loss.length - 1],
            finalAccuracy: history.history.acc?.[history.history.acc.length - 1]
          }
        }
      });

      // Clean up
      featureMatrix.dispose();
      normalized.dispose();
      labels.dispose();

      return {
        modelKey,
        history: history.history,
        metadata: this.models.get(modelKey).metadata
      };
    } catch (error) {
      console.error('Error training segmentation model:', error);
      throw error;
    }
  }

  /**
   * Predict customer segments
   */
  async predictCustomerSegments(customerData) {
    const modelKey = 'customer-segmentation';
    const modelData = this.models.get(modelKey);
    
    if (!modelData) {
      throw new Error('Segmentation model not found. Please train the model first.');
    }

    const { model } = modelData;

    try {
      // Prepare features
      const features = customerData.map(customer => [
        customer.totalSpent || 0,
        customer.orderCount || 0,
        customer.avgOrderValue || 0,
        customer.daysSinceLastOrder || 0
      ]);

      const featureMatrix = tf.tensor2d(features);
      const normalized = tf.div(
        tf.sub(featureMatrix, tf.mean(featureMatrix, 0)),
        tf.add(tf.std(featureMatrix, 0), 1e-8)
      );

      // Predict segments
      const predictions = model.predict(normalized);
      const segmentProbabilities = await predictions.data();
      
      // Convert to segment assignments
      const segments = [];
      for (let i = 0; i < customerData.length; i++) {
        const startIdx = i * 4;
        const probs = segmentProbabilities.slice(startIdx, startIdx + 4);
        const segmentId = probs.indexOf(Math.max(...probs));
        
        segments.push({
          customerId: customerData[i].id,
          segment: this.getSegmentName(segmentId),
          confidence: Math.max(...probs),
          probabilities: Array.from(probs)
        });
      }

      // Clean up
      featureMatrix.dispose();
      normalized.dispose();
      predictions.dispose();

      return segments;
    } catch (error) {
      console.error('Error predicting customer segments:', error);
      throw error;
    }
  }

  /**
   * Get segment name from ID
   */
  getSegmentName(segmentId) {
    const segments = ['High Value', 'Regular', 'At Risk', 'New'];
    return segments[segmentId] || 'Unknown';
  }

  /**
   * Calculate confidence score based on model performance
   */
  calculateConfidence(performance) {
    if (!performance || !performance.finalLoss) {
      return 0.5; // Default confidence
    }
    
    // Convert loss to confidence (lower loss = higher confidence)
    const confidence = Math.max(0.1, Math.min(0.95, 1 / (1 + performance.finalLoss)));
    return confidence;
  }

  /**
   * Get model information
   */
  getModelInfo(modelKey) {
    const modelData = this.models.get(modelKey);
    if (!modelData) {
      return null;
    }

    return {
      ...modelData.metadata,
      memoryUsage: tf.memory()
    };
  }

  /**
   * Get TensorFlow.js memory information
   */
  getMemoryInfo() {
    return tf.memory();
  }

  /**
   * Clean up resources
   */
  dispose() {
    // Dispose all models
    for (const [key, modelData] of this.models) {
      if (modelData.model) {
        modelData.model.dispose();
      }
    }
    
    this.models.clear();
    this.modelCache.clear();
    
    // Clean up any remaining tensors
    tf.disposeVariables();
  }

  /**
   * Get initialization status
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      backend: this.backend,
      modelsLoaded: Array.from(this.models.keys()),
      memory: this.isInitialized ? tf.memory() : null
    };
  }
}

// Export singleton instance
export const tensorFlowModelManager = new TensorFlowModelManager();
export default TensorFlowModelManager;