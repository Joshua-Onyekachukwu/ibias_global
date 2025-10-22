-- AI Infrastructure Tables Migration
-- Creates all tables needed for AI models, forecasting, segmentation, and learning loop

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. AI_MODELS TABLE
-- Tracks AI model configurations, versions, and performance
CREATE TABLE IF NOT EXISTS ai_models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    model_name VARCHAR(100) NOT NULL, -- 'timesfm', 'llama', 'openai', 'sentiment'
    model_type VARCHAR(50) NOT NULL, -- 'forecasting', 'nlp', 'recommendation', 'segmentation'
    model_version VARCHAR(50) NOT NULL,
    model_config JSONB NOT NULL, -- Model configuration parameters
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'training', 'error'
    performance_metrics JSONB, -- Accuracy, precision, recall, etc.
    training_data_info JSONB, -- Information about training data used
    last_trained_at TIMESTAMP WITH TIME ZONE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    usage_count INTEGER DEFAULT 0,
    error_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, model_name, model_version)
);

-- 2. REVENUE_FORECASTS TABLE
-- Stores revenue forecasting results and predictions
CREATE TABLE IF NOT EXISTS revenue_forecasts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id) ON DELETE SET NULL,
    forecast_date DATE NOT NULL,
    forecast_period VARCHAR(20) NOT NULL, -- 'daily', 'weekly', 'monthly', 'quarterly'
    forecast_horizon INTEGER NOT NULL, -- Number of periods ahead
    predicted_value DECIMAL(15,2) NOT NULL,
    confidence_interval_lower DECIMAL(15,2),
    confidence_interval_upper DECIMAL(15,2),
    confidence_score DECIMAL(5,4), -- 0.0000 to 1.0000
    actual_value DECIMAL(15,2), -- Filled in when actual data becomes available
    accuracy_score DECIMAL(5,4), -- Calculated when actual vs predicted is compared
    input_data JSONB, -- Historical data used for prediction
    model_parameters JSONB, -- Parameters used for this specific forecast
    seasonality_factors JSONB, -- Detected seasonal patterns
    trend_analysis JSONB, -- Trend information
    anomaly_flags JSONB, -- Any anomalies detected in the forecast
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. CUSTOMER_SEGMENTS TABLE
-- Stores customer segmentation results and characteristics
CREATE TABLE IF NOT EXISTS customer_segments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id) ON DELETE SET NULL,
    segment_name VARCHAR(100) NOT NULL,
    segment_type VARCHAR(50) NOT NULL, -- 'behavioral', 'demographic', 'value', 'lifecycle'
    segment_description TEXT,
    segment_criteria JSONB NOT NULL, -- Criteria used to define the segment
    customer_count INTEGER DEFAULT 0,
    avg_customer_value DECIMAL(12,2),
    avg_order_frequency DECIMAL(8,2),
    churn_risk_score DECIMAL(5,4), -- 0.0000 to 1.0000
    growth_potential DECIMAL(5,4), -- 0.0000 to 1.0000
    segment_characteristics JSONB, -- Key characteristics of this segment
    recommended_actions JSONB, -- AI-generated recommendations for this segment
    performance_metrics JSONB, -- Segment performance over time
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, segment_name)
);

-- 4. AI_RECOMMENDATIONS TABLE (Enhanced version of existing)
-- Stores AI-generated recommendations with detailed tracking
CREATE TABLE IF NOT EXISTS ai_recommendations_enhanced (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id) ON DELETE SET NULL,
    recommendation_type VARCHAR(100) NOT NULL, -- 'revenue_optimization', 'customer_retention', 'inventory', 'marketing', 'pricing'
    category VARCHAR(50) NOT NULL, -- 'operational', 'strategic', 'tactical'
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    detailed_analysis JSONB, -- Detailed AI analysis and reasoning
    recommended_actions JSONB NOT NULL, -- Specific action steps
    priority_score DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
    confidence_score DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
    impact_score DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
    estimated_revenue_impact DECIMAL(15,2),
    estimated_cost_savings DECIMAL(15,2),
    implementation_effort VARCHAR(20), -- 'low', 'medium', 'high'
    implementation_timeframe VARCHAR(50), -- '1-2 weeks', '1 month', '3 months', etc.
    prerequisites JSONB, -- What needs to be in place before implementation
    success_metrics JSONB, -- How to measure success
    risk_factors JSONB, -- Potential risks and mitigation strategies
    data_sources JSONB, -- Data sources used to generate recommendation
    model_version VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'accepted', 'implemented', 'dismissed', 'expired'
    user_feedback_score INTEGER, -- 1-5 rating from user
    user_feedback_text TEXT,
    implementation_notes TEXT,
    implementation_date TIMESTAMP WITH TIME ZONE,
    results_tracked JSONB, -- Actual results after implementation
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. ANOMALY_DETECTIONS TABLE
-- Stores detected anomalies in business data
CREATE TABLE IF NOT EXISTS anomaly_detections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id) ON DELETE SET NULL,
    anomaly_type VARCHAR(100) NOT NULL, -- 'revenue_spike', 'revenue_drop', 'unusual_orders', 'inventory_anomaly'
    severity VARCHAR(20) NOT NULL, -- 'low', 'medium', 'high', 'critical'
    data_source VARCHAR(100) NOT NULL, -- 'revenue', 'orders', 'customers', 'inventory'
    detection_date TIMESTAMP WITH TIME ZONE NOT NULL,
    anomaly_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    anomaly_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    anomaly_value DECIMAL(15,2),
    expected_value DECIMAL(15,2),
    deviation_percentage DECIMAL(8,4), -- Percentage deviation from expected
    confidence_score DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
    anomaly_description TEXT,
    potential_causes JSONB, -- AI-suggested potential causes
    recommended_actions JSONB, -- AI-suggested actions to take
    context_data JSONB, -- Additional context about the anomaly
    investigation_notes TEXT, -- User notes about investigation
    resolution_status VARCHAR(50) DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'false_positive'
    resolution_notes TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. AI_LEARNING_LOG_ENHANCED TABLE (Enhanced version of existing)
-- Comprehensive learning loop tracking for AI improvement
CREATE TABLE IF NOT EXISTS ai_learning_log_enhanced (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id) ON DELETE SET NULL,
    recommendation_id UUID REFERENCES ai_recommendations_enhanced(id) ON DELETE SET NULL,
    forecast_id UUID REFERENCES revenue_forecasts(id) ON DELETE SET NULL,
    segment_id UUID REFERENCES customer_segments(id) ON DELETE SET NULL,
    anomaly_id UUID REFERENCES anomaly_detections(id) ON DELETE SET NULL,
    interaction_type VARCHAR(100) NOT NULL, -- 'recommendation_feedback', 'forecast_accuracy', 'segment_validation', 'anomaly_confirmation'
    action_taken VARCHAR(100) NOT NULL, -- 'accepted', 'dismissed', 'implemented', 'modified', 'confirmed', 'rejected'
    feedback_score INTEGER, -- 1-5 rating
    feedback_text TEXT,
    accuracy_score DECIMAL(5,4), -- For forecasts and predictions
    business_impact JSONB, -- Measured business impact
    user_context JSONB, -- User behavior and context data
    session_data JSONB, -- Session information when feedback was given
    model_version VARCHAR(50),
    model_parameters JSONB, -- Model parameters at time of interaction
    improvement_suggestions JSONB, -- AI-generated suggestions for improvement
    learning_weight DECIMAL(5,4) DEFAULT 1.0000, -- Weight for learning algorithm
    processed_for_training BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CREATE INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_ai_models_user_id ON ai_models(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_models_name_version ON ai_models(model_name, model_version);
CREATE INDEX IF NOT EXISTS idx_ai_models_type ON ai_models(model_type);
CREATE INDEX IF NOT EXISTS idx_ai_models_status ON ai_models(status);

CREATE INDEX IF NOT EXISTS idx_revenue_forecasts_user_id ON revenue_forecasts(user_id);
CREATE INDEX IF NOT EXISTS idx_revenue_forecasts_model_id ON revenue_forecasts(model_id);
CREATE INDEX IF NOT EXISTS idx_revenue_forecasts_date ON revenue_forecasts(forecast_date);
CREATE INDEX IF NOT EXISTS idx_revenue_forecasts_period ON revenue_forecasts(forecast_period);

CREATE INDEX IF NOT EXISTS idx_customer_segments_user_id ON customer_segments(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_segments_model_id ON customer_segments(model_id);
CREATE INDEX IF NOT EXISTS idx_customer_segments_type ON customer_segments(segment_type);
CREATE INDEX IF NOT EXISTS idx_customer_segments_name ON customer_segments(segment_name);

CREATE INDEX IF NOT EXISTS idx_ai_recommendations_enhanced_user_id ON ai_recommendations_enhanced(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_enhanced_model_id ON ai_recommendations_enhanced(model_id);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_enhanced_type ON ai_recommendations_enhanced(recommendation_type);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_enhanced_status ON ai_recommendations_enhanced(status);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_enhanced_priority ON ai_recommendations_enhanced(priority_score);

CREATE INDEX IF NOT EXISTS idx_anomaly_detections_user_id ON anomaly_detections(user_id);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_model_id ON anomaly_detections(model_id);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_type ON anomaly_detections(anomaly_type);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_severity ON anomaly_detections(severity);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_date ON anomaly_detections(detection_date);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_status ON anomaly_detections(resolution_status);

CREATE INDEX IF NOT EXISTS idx_ai_learning_log_enhanced_user_id ON ai_learning_log_enhanced(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_learning_log_enhanced_model_id ON ai_learning_log_enhanced(model_id);
CREATE INDEX IF NOT EXISTS idx_ai_learning_log_enhanced_type ON ai_learning_log_enhanced(interaction_type);
CREATE INDEX IF NOT EXISTS idx_ai_learning_log_enhanced_processed ON ai_learning_log_enhanced(processed_for_training);

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE ai_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations_enhanced ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomaly_detections ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_learning_log_enhanced ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES FOR AI_MODELS
CREATE POLICY "Users can view own AI models" ON ai_models
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own AI models" ON ai_models
    FOR ALL USING (auth.uid() = user_id);

-- RLS POLICIES FOR REVENUE_FORECASTS
CREATE POLICY "Users can view own revenue forecasts" ON revenue_forecasts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own revenue forecasts" ON revenue_forecasts
    FOR ALL USING (auth.uid() = user_id);

-- RLS POLICIES FOR CUSTOMER_SEGMENTS
CREATE POLICY "Users can view own customer segments" ON customer_segments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own customer segments" ON customer_segments
    FOR ALL USING (auth.uid() = user_id);

-- RLS POLICIES FOR AI_RECOMMENDATIONS_ENHANCED
CREATE POLICY "Users can view own AI recommendations" ON ai_recommendations_enhanced
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own AI recommendations" ON ai_recommendations_enhanced
    FOR ALL USING (auth.uid() = user_id);

-- RLS POLICIES FOR ANOMALY_DETECTIONS
CREATE POLICY "Users can view own anomaly detections" ON anomaly_detections
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own anomaly detections" ON anomaly_detections
    FOR ALL USING (auth.uid() = user_id);

-- RLS POLICIES FOR AI_LEARNING_LOG_ENHANCED
CREATE POLICY "Users can view own AI learning log" ON ai_learning_log_enhanced
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own AI learning log" ON ai_learning_log_enhanced
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- GRANT PERMISSIONS TO AUTHENTICATED USERS
GRANT SELECT, INSERT, UPDATE, DELETE ON ai_models TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON revenue_forecasts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON customer_segments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ai_recommendations_enhanced TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON anomaly_detections TO authenticated;
GRANT SELECT, INSERT ON ai_learning_log_enhanced TO authenticated;

-- GRANT BASIC READ ACCESS TO ANON ROLE (for public demos)
GRANT SELECT ON ai_models TO anon;
GRANT SELECT ON revenue_forecasts TO anon;
GRANT SELECT ON customer_segments TO anon;
GRANT SELECT ON ai_recommendations_enhanced TO anon;
GRANT SELECT ON anomaly_detections TO anon;

-- CREATE FUNCTIONS FOR AI OPERATIONS

-- Function to update model usage statistics
CREATE OR REPLACE FUNCTION update_model_usage(model_uuid UUID)
RETURNS void AS $$
BEGIN
    UPDATE ai_models 
    SET usage_count = usage_count + 1,
        last_used_at = NOW(),
        updated_at = NOW()
    WHERE id = model_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to record model error
CREATE OR REPLACE FUNCTION record_model_error(model_uuid UUID)
RETURNS void AS $$
BEGIN
    UPDATE ai_models 
    SET error_count = error_count + 1,
        updated_at = NOW()
    WHERE id = model_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate forecast accuracy
CREATE OR REPLACE FUNCTION calculate_forecast_accuracy(forecast_uuid UUID, actual_val DECIMAL)
RETURNS DECIMAL AS $$
DECLARE
    predicted_val DECIMAL;
    accuracy DECIMAL;
BEGIN
    SELECT predicted_value INTO predicted_val 
    FROM revenue_forecasts 
    WHERE id = forecast_uuid;
    
    IF predicted_val > 0 THEN
        accuracy = 1.0 - ABS(actual_val - predicted_val) / predicted_val;
        accuracy = GREATEST(0.0, accuracy); -- Ensure non-negative
        
        UPDATE revenue_forecasts 
        SET actual_value = actual_val,
            accuracy_score = accuracy,
            updated_at = NOW()
        WHERE id = forecast_uuid;
        
        RETURN accuracy;
    ELSE
        RETURN NULL;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-expire old recommendations
CREATE OR REPLACE FUNCTION expire_old_recommendations()
RETURNS void AS $$
BEGIN
    UPDATE ai_recommendations_enhanced 
    SET status = 'expired',
        updated_at = NOW()
    WHERE status = 'pending' 
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to auto-expire recommendations
CREATE OR REPLACE FUNCTION trigger_expire_recommendations()
RETURNS trigger AS $$
BEGIN
    PERFORM expire_old_recommendations();
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger that runs daily to expire old recommendations
-- Note: This would typically be handled by a cron job in production
CREATE TRIGGER auto_expire_recommendations
    AFTER INSERT OR UPDATE ON ai_recommendations_enhanced
    FOR EACH STATEMENT
    EXECUTE FUNCTION trigger_expire_recommendations();

-- Comments for documentation
COMMENT ON TABLE ai_models IS 'Tracks AI model configurations, versions, and performance metrics';
COMMENT ON TABLE revenue_forecasts IS 'Stores revenue forecasting results and predictions with confidence intervals';
COMMENT ON TABLE customer_segments IS 'Stores customer segmentation results and characteristics';
COMMENT ON TABLE ai_recommendations_enhanced IS 'Enhanced AI recommendations with detailed tracking and implementation status';
COMMENT ON TABLE anomaly_detections IS 'Stores detected anomalies in business data with investigation tracking';
COMMENT ON TABLE ai_learning_log_enhanced IS 'Comprehensive learning loop tracking for AI model improvement';