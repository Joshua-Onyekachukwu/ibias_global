# IBIAS Backend - Supabase Edge Functions

## 🚀 Overview

This directory contains the backend implementation for IBIAS using Supabase Edge Functions. The backend provides AI-powered analytics, secure authentication, and real-time data processing capabilities.

## 🏗️ Architecture

### Edge Functions Structure
```
supabase/
├── functions/
│   ├── _shared/                    # Shared utilities and helpers
│   │   ├── ai-orchestrator.ts      # AI model orchestration
│   │   ├── auth.ts                 # Authentication helpers
│   │   ├── cors.ts                 # CORS configuration
│   │   ├── rate-limiter.ts         # Rate limiting utilities
│   │   ├── ai-models.ts            # AI model configurations
│   │   └── error-handler.ts        # Error handling utilities
│   ├── ai-insights/                # Business insights generation
│   │   └── index.ts
│   ├── ai-revenue-forecast/        # Revenue forecasting
│   │   └── index.ts
│   ├── ai-customer-segmentation/   # Customer analysis
│   │   └── index.ts
│   ├── ai-recommendations/         # Smart recommendations
│   │   └── index.ts
│   ├── ai-anomaly-detection/       # Anomaly detection
│   │   └── index.ts
│   └── ai-health/                  # Health check endpoint
│       └── index.ts
├── migrations/                     # Database migrations
│   ├── 001_initial_schema.sql
│   ├── 20241222_create_business_data_tables.sql
│   ├── 20241222_fix_daily_metrics_precision.sql
│   ├── 20241222_grant_permissions.sql
│   ├── 20241223_create_ai_tables.sql
│   └── 20241224_team_management_rbac.sql
└── config.toml                     # Supabase configuration
```

## 🤖 AI Edge Functions

### 1. AI Insights (`ai-insights`)
**Purpose**: Generates intelligent business insights from data patterns

**Features**:
- Real-time data analysis
- Pattern recognition
- Actionable insights generation
- Confidence scoring
- Multi-source data integration

**API Endpoint**: `POST /functions/v1/ai-insights`

**Request Body**:
```json
{
  "data": {
    "revenue": [/* revenue data */],
    "customers": [/* customer data */],
    "timeframe": "30d"
  },
  "options": {
    "includeRecommendations": true,
    "confidenceThreshold": 0.7
  }
}
```

**Response**:
```json
{
  "insights": [
    {
      "id": "insight_1",
      "title": "Revenue Growth Trend",
      "description": "Revenue has increased by 15% over the last 30 days",
      "confidence": 0.85,
      "category": "revenue",
      "actionable": true,
      "recommendations": ["Increase marketing spend", "Expand product line"]
    }
  ],
  "metadata": {
    "generatedAt": "2024-01-01T00:00:00Z",
    "model": "gpt-4",
    "processingTime": 1.2
  }
}
```

### 2. Revenue Forecast (`ai-revenue-forecast`)
**Purpose**: Provides predictive revenue analytics and forecasting

**Features**:
- Time series analysis
- Seasonal trend detection
- Multiple forecasting models
- Confidence intervals
- Scenario planning

**API Endpoint**: `POST /functions/v1/ai-revenue-forecast`

**Request Body**:
```json
{
  "historicalData": [
    {
      "date": "2024-01-01",
      "revenue": 10000,
      "orders": 150
    }
  ],
  "forecastPeriod": "90d",
  "includeScenarios": true
}
```

**Response**:
```json
{
  "forecast": [
    {
      "date": "2024-02-01",
      "predictedRevenue": 12000,
      "confidence": 0.78,
      "lowerBound": 10500,
      "upperBound": 13500
    }
  ],
  "scenarios": {
    "optimistic": [/* optimistic forecast */],
    "pessimistic": [/* pessimistic forecast */],
    "realistic": [/* realistic forecast */]
  },
  "insights": [
    "Expected 20% growth in Q2",
    "Seasonal peak predicted in March"
  ]
}
```

### 3. Customer Segmentation (`ai-customer-segmentation`)
**Purpose**: Intelligent customer analysis and segmentation

**Features**:
- RFM analysis (Recency, Frequency, Monetary)
- Behavioral segmentation
- Predictive customer lifetime value
- Churn prediction
- Personalization insights

**API Endpoint**: `POST /functions/v1/ai-customer-segmentation`

**Request Body**:
```json
{
  "customers": [
    {
      "id": "customer_1",
      "lastPurchase": "2024-01-15",
      "totalSpent": 1500,
      "orderCount": 8,
      "avgOrderValue": 187.5
    }
  ],
  "segmentationCriteria": ["rfm", "behavioral", "predictive"]
}
```

**Response**:
```json
{
  "segments": [
    {
      "name": "High Value Customers",
      "description": "Customers with high CLV and frequent purchases",
      "customerIds": ["customer_1", "customer_5"],
      "characteristics": {
        "avgClv": 2500,
        "avgFrequency": 12,
        "churnRisk": "low"
      },
      "recommendations": [
        "Offer premium products",
        "Implement loyalty program"
      ]
    }
  ],
  "insights": [
    "23% of customers generate 67% of revenue",
    "High-value segment growing by 15% monthly"
  ]
}
```

### 4. Smart Recommendations (`ai-recommendations`)
**Purpose**: Generates actionable business recommendations

**Features**:
- Context-aware recommendations
- Priority scoring
- Impact estimation
- Implementation guidance
- Success metrics

**API Endpoint**: `POST /functions/v1/ai-recommendations`

**Request Body**:
```json
{
  "context": {
    "businessType": "ecommerce",
    "currentMetrics": {
      "revenue": 50000,
      "customers": 1200,
      "conversionRate": 0.035
    },
    "goals": ["increase_revenue", "improve_retention"]
  }
}
```

**Response**:
```json
{
  "recommendations": [
    {
      "id": "rec_1",
      "title": "Implement Abandoned Cart Recovery",
      "description": "Set up automated email sequences for cart abandonment",
      "priority": "high",
      "estimatedImpact": {
        "revenue": "+8%",
        "conversionRate": "+2.1%"
      },
      "implementation": {
        "effort": "medium",
        "timeframe": "2-3 weeks",
        "resources": ["email_platform", "automation_tool"]
      },
      "successMetrics": ["cart_recovery_rate", "email_open_rate"]
    }
  ]
}
```

### 5. Anomaly Detection (`ai-anomaly-detection`)
**Purpose**: Detects unusual patterns and anomalies in business data

**Features**:
- Real-time monitoring
- Statistical anomaly detection
- Alert generation
- Root cause analysis
- Trend deviation detection

**API Endpoint**: `POST /functions/v1/ai-anomaly-detection`

**Request Body**:
```json
{
  "data": [
    {
      "timestamp": "2024-01-01T00:00:00Z",
      "metric": "revenue",
      "value": 1000
    }
  ],
  "sensitivity": "medium",
  "alertThreshold": 0.05
}
```

**Response**:
```json
{
  "anomalies": [
    {
      "timestamp": "2024-01-15T14:30:00Z",
      "metric": "revenue",
      "value": 150,
      "expectedValue": 1000,
      "severity": "high",
      "confidence": 0.92,
      "possibleCauses": [
        "System downtime",
        "Payment processing issue",
        "Marketing campaign ended"
      ]
    }
  ],
  "alerts": [
    {
      "type": "revenue_drop",
      "message": "Revenue dropped 85% below expected value",
      "urgency": "immediate"
    }
  ]
}
```

### 6. Health Check (`ai-health`)
**Purpose**: Monitors the health and status of AI services

**Features**:
- Service availability monitoring
- AI model status checking
- Performance metrics
- System diagnostics

**API Endpoint**: `GET /functions/v1/ai-health`

**Response**:
```json
{
  "status": "healthy",
  "services": {
    "openai": "operational",
    "anthropic": "operational",
    "database": "operational"
  },
  "metrics": {
    "responseTime": "120ms",
    "uptime": "99.9%",
    "requestCount": 1250
  }
}
```

## 🔧 Shared Utilities

### AI Orchestrator (`_shared/ai-orchestrator.ts`)
Manages AI model selection, fallback handling, and response optimization.

**Features**:
- Multi-provider support (OpenAI, Anthropic, local models)
- Automatic fallback handling
- Response caching
- Model performance tracking
- Cost optimization

### Authentication (`_shared/auth.ts`)
Handles user authentication and authorization for Edge Functions.

**Features**:
- JWT token validation
- User context extraction
- Role-based access control
- Session management

### CORS Configuration (`_shared/cors.ts`)
Manages Cross-Origin Resource Sharing for secure API access.

### Rate Limiter (`_shared/rate-limiter.ts`)
Implements rate limiting to prevent abuse and ensure fair usage.

**Features**:
- User-based rate limiting
- Configurable limits per endpoint
- Redis-based storage
- Graceful degradation

### AI Models (`_shared/ai-models.ts`)
Centralized AI model configurations and management.

### Error Handler (`_shared/error-handler.ts`)
Standardized error handling across all Edge Functions.

## 🗄️ Database Schema

### Core Tables

#### Business Data Tables
```sql
-- Daily business metrics
CREATE TABLE daily_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  date DATE NOT NULL,
  revenue DECIMAL(12,2) DEFAULT 0,
  orders INTEGER DEFAULT 0,
  customers INTEGER DEFAULT 0,
  avg_order_value DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customer data
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  customer_id TEXT NOT NULL,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  total_spent DECIMAL(10,2) DEFAULT 0,
  order_count INTEGER DEFAULT 0,
  last_order_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders data
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  order_id TEXT NOT NULL,
  customer_id UUID REFERENCES customers(id),
  total_amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  order_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### AI Tables
```sql
-- AI insights storage
CREATE TABLE ai_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  insight_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  confidence DECIMAL(3,2),
  category TEXT,
  actionable BOOLEAN DEFAULT false,
  recommendations JSONB,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI learning log for continuous improvement
CREATE TABLE ai_learning_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  function_name TEXT NOT NULL,
  model_version TEXT NOT NULL,
  input_data JSONB NOT NULL,
  output_data JSONB NOT NULL,
  feedback_score INTEGER,
  processing_time DECIMAL(8,3),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rate limiting
CREATE TABLE rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 0,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, endpoint)
);
```

## 🔐 Security Features

### Authentication & Authorization
- **JWT Validation**: All requests validated against Supabase Auth
- **Row Level Security**: Database-level security policies
- **API Key Management**: Secure handling of third-party API keys
- **User Context**: Proper user isolation and data access

### Rate Limiting
- **Per-User Limits**: 10 requests per hour per user for AI functions
- **Global Limits**: 1000 requests per hour globally
- **Burst Protection**: Prevents rapid-fire requests
- **Graceful Degradation**: Informative error messages

### Data Protection
- **Input Validation**: Comprehensive input sanitization
- **Output Filtering**: Sensitive data filtering
- **Encryption**: All data encrypted in transit and at rest
- **Audit Logging**: Complete audit trail for all operations

## 🚀 Deployment

### Prerequisites
- Supabase CLI installed
- Supabase project configured
- Environment variables set

### Local Development
```bash
# Start Supabase locally
supabase start

# Serve functions locally
supabase functions serve

# Test function
curl -X POST 'http://localhost:54321/functions/v1/ai-insights' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"data": {"revenue": [1000, 1200, 1100]}}'
```

### Production Deployment
```bash
# Deploy all functions
supabase functions deploy

# Deploy specific function
supabase functions deploy ai-insights

# Set environment variables
supabase secrets set OPENAI_API_KEY=your_openai_key
supabase secrets set ANTHROPIC_API_KEY=your_anthropic_key
```

## 🔧 Configuration

### Environment Variables
```bash
# AI Provider Keys
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Database Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Rate Limiting
REDIS_URL=redis://localhost:6379
RATE_LIMIT_WINDOW=3600
RATE_LIMIT_MAX_REQUESTS=10

# Monitoring
SENTRY_DSN=https://...
LOG_LEVEL=info
```

## 📊 Monitoring & Observability

### Logging
- **Structured Logging**: JSON-formatted logs for easy parsing
- **Request Tracing**: Complete request lifecycle tracking
- **Error Tracking**: Comprehensive error logging and alerting
- **Performance Metrics**: Response time and throughput monitoring

### Metrics
- **Function Invocations**: Track usage patterns
- **Response Times**: Monitor performance
- **Error Rates**: Track reliability
- **AI Model Usage**: Monitor AI provider usage and costs

### Alerting
- **Error Rate Alerts**: Notify on high error rates
- **Performance Alerts**: Alert on slow response times
- **Usage Alerts**: Monitor for unusual usage patterns
- **Cost Alerts**: Track AI provider costs

## 🧪 Testing

### Unit Tests
```bash
# Run unit tests
deno test --allow-all tests/

# Run specific test
deno test --allow-all tests/ai-insights.test.ts
```

### Integration Tests
```bash
# Test against local Supabase
supabase test

# Test specific function
supabase functions test ai-insights
```

### Load Testing
```bash
# Load test with Artillery
artillery run load-test.yml

# Custom load test
k6 run load-test.js
```

## 🔮 Future Enhancements

### Planned Features
- **Multi-tenant Support**: Isolated data and processing per tenant
- **Advanced AI Models**: Integration with latest AI models
- **Real-time Processing**: WebSocket-based real-time AI processing
- **Custom Models**: Support for custom-trained models
- **API Marketplace**: Extensible API ecosystem

### Performance Optimizations
- **Edge Caching**: Intelligent caching at edge locations
- **Model Optimization**: Optimized AI model selection
- **Parallel Processing**: Concurrent AI processing
- **Resource Pooling**: Efficient resource utilization

---

**Built with ❤️ using Supabase Edge Functions and Deno**