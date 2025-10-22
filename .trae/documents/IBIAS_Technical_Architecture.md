# IBIAS Technical Architecture Document
## AI-Powered Business Intelligence Platform

---

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Supabase SDK]
    C --> D[Supabase Service]
    B --> E[OpenAI API]
    B --> F[E-commerce APIs]

    subgraph "Frontend Layer"
        B
    end

    subgraph "Backend Services"
        D
        E
        F
    end

    subgraph "Data Layer"
        G[Supabase Database]
        H[Supabase Storage]
        I[Supabase Edge Functions]
    end

    D --> G
    D --> H
    D --> I
    E --> I
    F --> I
```

## 2. Technology Description

- **Frontend**: React@18 + TailwindCSS@3 + Vite + Framer Motion + Lucide React
- **Backend**: Supabase (Authentication, Database, Storage, Edge Functions)
- **AI Integration**: OpenAI GPT-4 + GPT-3.5-turbo APIs
- **E-commerce APIs**: Shopify Admin API + WooCommerce REST API
- **Deployment**: Vercel (Frontend) + Supabase (Backend)
- **State Management**: React Context + Custom hooks
- **Charts & Visualization**: Recharts + D3-scale

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| / | Landing page with value proposition and sign-up |
| /auth/login | User authentication and login |
| /auth/register | New user registration |
| /onboarding | Store connection and initial setup |
| /dashboard | Main dashboard with metrics and AI insights |
| /insights | Detailed AI recommendations and impact tracking |
| /analytics | Advanced analytics and reporting |
| /integrations | Store connections and data sync management |
| /settings | Account, billing, and team management |
| /billing | Subscription management and payment |

## 4. API Definitions

### 4.1 Core API Endpoints

**Authentication APIs (Supabase)**
```
POST /auth/v1/signup
POST /auth/v1/token
POST /auth/v1/logout
```

**Store Integration APIs**
```
POST /api/integrations/shopify/connect
GET /api/integrations/shopify/status
POST /api/integrations/woocommerce/connect
GET /api/integrations/sync-status
```

**AI Insights APIs**
```
GET /api/insights/recommendations
POST /api/insights/generate
PUT /api/insights/{id}/implement
GET /api/insights/impact-tracking
```

**Analytics APIs**
```
GET /api/analytics/revenue
GET /api/analytics/customers
GET /api/analytics/products
GET /api/analytics/forecasts
```

### 4.2 Data Types

**User Profile**
```typescript
interface UserProfile {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro' | 'business';
  created_at: string;
  store_connected: boolean;
}
```

**Store Integration**
```typescript
interface StoreIntegration {
  id: string;
  user_id: string;
  platform: 'shopify' | 'woocommerce';
  store_url: string;
  access_token: string;
  sync_status: 'active' | 'error' | 'syncing';
  last_sync: string;
}
```

**AI Recommendation**
```typescript
interface AIRecommendation {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: 'revenue' | 'marketing' | 'inventory' | 'customer';
  priority: 'high' | 'medium' | 'low';
  impact_estimate: number;
  implementation_status: 'pending' | 'implemented' | 'dismissed';
  created_at: string;
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Client / Frontend] --> B[Supabase Edge Functions]
    B --> C[AI Service Layer]
    B --> D[Integration Service Layer]
    B --> E[Analytics Service Layer]
    C --> F[OpenAI API]
    D --> G[Shopify API]
    D --> H[WooCommerce API]
    E --> I[(Supabase Database)]

    subgraph "Supabase Backend"
        B
        C
        D
        E
        I
    end

    subgraph "External APIs"
        F
        G
        H
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USERS ||--o{ STORE_INTEGRATIONS : has
    USERS ||--o{ AI_RECOMMENDATIONS : receives
    USERS ||--o{ ANALYTICS_DATA : owns
    STORE_INTEGRATIONS ||--o{ SYNC_LOGS : generates
    AI_RECOMMENDATIONS ||--o{ IMPLEMENTATION_TRACKING : tracks

    USERS {
        uuid id PK
        string email
        string name
        string plan
        timestamp created_at
        boolean store_connected
    }

    STORE_INTEGRATIONS {
        uuid id PK
        uuid user_id FK
        string platform
        string store_url
        string access_token
        string sync_status
        timestamp last_sync
    }

    AI_RECOMMENDATIONS {
        uuid id PK
        uuid user_id FK
        string title
        text description
        string category
        string priority
        decimal impact_estimate
        string implementation_status
        timestamp created_at
    }

    ANALYTICS_DATA {
        uuid id PK
        uuid user_id FK
        date data_date
        decimal revenue
        integer orders
        integer customers
        decimal conversion_rate
    }

    SYNC_LOGS {
        uuid id PK
        uuid integration_id FK
        string status
        text error_message
        timestamp created_at
    }

    IMPLEMENTATION_TRACKING {
        uuid id PK
        uuid recommendation_id FK
        decimal before_metric
        decimal after_metric
        timestamp implemented_at
        timestamp measured_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
-- Create users table (extends Supabase auth.users)
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'business')),
    store_connected BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile" ON public.user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
    FOR UPDATE USING (auth.uid() = id);
```

**Store Integrations Table**
```sql
CREATE TABLE public.store_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('shopify', 'woocommerce')),
    store_url VARCHAR(255) NOT NULL,
    access_token TEXT NOT NULL,
    sync_status VARCHAR(20) DEFAULT 'active' CHECK (sync_status IN ('active', 'error', 'syncing')),
    last_sync TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.store_integrations ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage own integrations" ON public.store_integrations
    FOR ALL USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_store_integrations_user_id ON public.store_integrations(user_id);
CREATE INDEX idx_store_integrations_platform ON public.store_integrations(platform);
```

**AI Recommendations Table**
```sql
CREATE TABLE public.ai_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(20) NOT NULL CHECK (category IN ('revenue', 'marketing', 'inventory', 'customer')),
    priority VARCHAR(10) NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
    impact_estimate DECIMAL(10,2) DEFAULT 0,
    implementation_status VARCHAR(20) DEFAULT 'pending' CHECK (implementation_status IN ('pending', 'implemented', 'dismissed')),
    ai_model_version VARCHAR(50) DEFAULT 'gpt-4',
    confidence_score DECIMAL(3,2) DEFAULT 0.5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own recommendations" ON public.ai_recommendations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own recommendations" ON public.ai_recommendations
    FOR UPDATE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_ai_recommendations_user_id ON public.ai_recommendations(user_id);
CREATE INDEX idx_ai_recommendations_status ON public.ai_recommendations(implementation_status);
CREATE INDEX idx_ai_recommendations_priority ON public.ai_recommendations(priority);
CREATE INDEX idx_ai_recommendations_created_at ON public.ai_recommendations(created_at DESC);
```

**Analytics Data Table**
```sql
CREATE TABLE public.analytics_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    data_date DATE NOT NULL,
    revenue DECIMAL(12,2) DEFAULT 0,
    orders INTEGER DEFAULT 0,
    customers INTEGER DEFAULT 0,
    conversion_rate DECIMAL(5,4) DEFAULT 0,
    avg_order_value DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.analytics_data ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own analytics" ON public.analytics_data
    FOR SELECT USING (auth.uid() = user_id);

-- Create indexes
CREATE UNIQUE INDEX idx_analytics_data_user_date ON public.analytics_data(user_id, data_date);
CREATE INDEX idx_analytics_data_date ON public.analytics_data(data_date DESC);
```

**Implementation Tracking Table**
```sql
CREATE TABLE public.implementation_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recommendation_id UUID NOT NULL REFERENCES public.ai_recommendations(id) ON DELETE CASCADE,
    before_metric DECIMAL(12,2),
    after_metric DECIMAL(12,2),
    metric_type VARCHAR(50) NOT NULL,
    implemented_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    measured_at TIMESTAMP WITH TIME ZONE,
    roi_percentage DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.implementation_tracking ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view tracking for own recommendations" ON public.implementation_tracking
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.ai_recommendations 
            WHERE id = recommendation_id AND user_id = auth.uid()
        )
    );

-- Create indexes
CREATE INDEX idx_implementation_tracking_recommendation_id ON public.implementation_tracking(recommendation_id);
CREATE INDEX idx_implementation_tracking_implemented_at ON public.implementation_tracking(implemented_at DESC);
```

**Grant permissions**
```sql
-- Grant basic access to anon role
GRANT SELECT ON public.user_profiles TO anon;

-- Grant full access to authenticated role
GRANT ALL PRIVILEGES ON public.user_profiles TO authenticated;
GRANT ALL PRIVILEGES ON public.store_integrations TO authenticated;
GRANT ALL PRIVILEGES ON public.ai_recommendations TO authenticated;
GRANT ALL PRIVILEGES ON public.analytics_data TO authenticated;
GRANT ALL PRIVILEGES ON public.implementation_tracking TO authenticated;
```

**Initial data for development**
```sql
-- Insert sample recommendation categories
INSERT INTO public.ai_recommendations (user_id, title, description, category, priority, impact_estimate)
VALUES 
    ('sample-user-id', 'Optimize Product Pricing', 'Increase prices on high-demand products by 15% to boost revenue', 'revenue', 'high', 2500.00),
    ('sample-user-id', 'Improve Email Marketing', 'Send abandoned cart emails to recover 20% of lost sales', 'marketing', 'medium', 1200.00),
    ('sample-user-id', 'Restock Popular Items', 'Reorder top 5 selling products to avoid stockouts', 'inventory', 'high', 3000.00);
```