-- IBIAS Platform Database Schema
-- Initial migration for core tables and RLS policies

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles Table
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    company_name VARCHAR(255),
    industry VARCHAR(100),
    store_count INTEGER DEFAULT 0,
    subscription_tier VARCHAR(50) DEFAULT 'free',
    subscription_status VARCHAR(50) DEFAULT 'active',
    trial_ends_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Store Integrations Table
CREATE TABLE store_integrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    store_name VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL, -- 'shopify', 'woocommerce', 'magento'
    store_url VARCHAR(500),
    api_credentials JSONB, -- Encrypted API keys and tokens
    connection_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'connected', 'error'
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_frequency VARCHAR(50) DEFAULT 'daily', -- 'hourly', 'daily', 'weekly'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Recommendations Table
CREATE TABLE ai_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_integrations(id) ON DELETE CASCADE,
    recommendation_type VARCHAR(100) NOT NULL, -- 'pricing', 'inventory', 'marketing', 'product'
    title VARCHAR(255) NOT NULL,
    description TEXT,
    impact_score DECIMAL(3,2), -- 0.00 to 1.00
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00
    estimated_revenue_impact DECIMAL(12,2),
    data_source JSONB, -- Source data used for recommendation
    ai_model_version VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'implemented', 'dismissed'
    implemented_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Analytics Data Table
CREATE TABLE analytics_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    store_id UUID REFERENCES store_integrations(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL, -- 'revenue', 'orders', 'customers', 'conversion_rate'
    metric_value DECIMAL(15,2),
    metric_date DATE NOT NULL,
    time_period VARCHAR(50), -- 'daily', 'weekly', 'monthly'
    raw_data JSONB, -- Original data from platform
    processed_data JSONB, -- Processed/calculated data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Implementation Tracking Table
CREATE TABLE implementation_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recommendation_id UUID REFERENCES ai_recommendations(id) ON DELETE CASCADE,
    implementation_status VARCHAR(50) DEFAULT 'not_started', -- 'not_started', 'in_progress', 'completed', 'failed'
    implementation_notes TEXT,
    before_metrics JSONB,
    after_metrics JSONB,
    roi_calculation DECIMAL(10,2),
    implementation_date TIMESTAMP WITH TIME ZONE,
    completion_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Learning Log Table (for continuous improvement)
CREATE TABLE ai_learning_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recommendation_id UUID REFERENCES ai_recommendations(id),
    action_type VARCHAR(100) NOT NULL, -- 'accepted', 'dismissed', 'implemented', 'feedback'
    feedback_score INTEGER, -- 1-5 rating
    feedback_text TEXT,
    user_context JSONB, -- User behavior and context data
    model_version VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_store_integrations_user_id ON store_integrations(user_id);
CREATE INDEX idx_ai_recommendations_user_id ON ai_recommendations(user_id);
CREATE INDEX idx_ai_recommendations_store_id ON ai_recommendations(store_id);
CREATE INDEX idx_analytics_data_user_id ON analytics_data(user_id);
CREATE INDEX idx_analytics_data_store_id ON analytics_data(store_id);
CREATE INDEX idx_analytics_data_date ON analytics_data(metric_date);
CREATE INDEX idx_implementation_tracking_user_id ON implementation_tracking(user_id);
CREATE INDEX idx_ai_learning_log_user_id ON ai_learning_log(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE implementation_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_learning_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for store_integrations
CREATE POLICY "Users can view own stores" ON store_integrations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own stores" ON store_integrations
    FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for ai_recommendations
CREATE POLICY "Users can view own recommendations" ON ai_recommendations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own recommendations" ON ai_recommendations
    FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for analytics_data
CREATE POLICY "Users can view own analytics" ON analytics_data
    FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for implementation_tracking
CREATE POLICY "Users can view own implementations" ON implementation_tracking
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own implementations" ON implementation_tracking
    FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for ai_learning_log
CREATE POLICY "Users can view own learning log" ON ai_learning_log
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own learning log" ON ai_learning_log
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON store_integrations TO authenticated;
GRANT SELECT, UPDATE ON ai_recommendations TO authenticated;
GRANT SELECT ON analytics_data TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON implementation_tracking TO authenticated;
GRANT SELECT, INSERT ON ai_learning_log TO authenticated;

-- Grant basic read access to anon role for public data
GRANT SELECT ON user_profiles TO anon;