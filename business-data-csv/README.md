# 📊 IBIAS Business Dataset - CSV Files

**Generated:** TechVibe Electronics Sample Dataset  
**Purpose:** Comprehensive e-commerce business data for testing IBIAS platform features  
**Total Records:** 49,707 across 9 data files  
**Time Period:** January 2022 - December 2024  

---

## 📁 File Overview

This folder contains a complete, realistic e-commerce business dataset in CSV format, designed to test all aspects of the IBIAS platform including analytics, AI recommendations, forecasting, and business intelligence features.

### 🗂️ Files Included

| File Name | Records | Description |
|-----------|---------|-------------|
| `customers.csv` | 5,000 | Customer profiles and demographics |
| `products.csv` | 500 | Product catalog with pricing and inventory |
| `orders.csv` | 10,000 | Order transactions and shipping details |
| `order_items.csv` | 30,036 | Individual items within each order |
| `marketing_campaigns.csv` | 50 | Marketing campaign performance data |
| `suppliers.csv` | 25 | Supplier information and relationships |
| `financial_records.csv` | 1,000 | Income and expense transactions |
| `inventory_movements.csv` | 2,000 | Stock movements and adjustments |
| `daily_metrics.csv` | 1,096 | Daily business KPIs and metrics |

---

## 📋 Detailed File Descriptions

### 👥 customers.csv
**Customer profiles and demographic information**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique customer identifier |
| `first_name` | String | Customer first name |
| `last_name` | String | Customer last name |
| `email` | String | Customer email address |
| `phone` | String | Customer phone number |
| `address` | String | Street address |
| `city` | String | City name |
| `state` | String | State abbreviation |
| `zip_code` | String | ZIP/postal code |
| `country` | String | Country (USA) |
| `date_joined` | Date | Customer registration date |
| `total_spent` | Decimal | Lifetime customer value |
| `order_count` | Integer | Total number of orders |
| `customer_segment` | String | Premium/Standard/Basic |
| `acquisition_channel` | String | How customer was acquired |

### 🛍️ products.csv
**Product catalog with pricing and inventory details**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique product identifier |
| `name` | String | Product name |
| `description` | String | Product description |
| `category` | String | Product category |
| `brand` | String | Product brand |
| `price` | Decimal | Selling price |
| `cost` | Decimal | Cost of goods sold |
| `sku` | String | Stock keeping unit |
| `stock_quantity` | Integer | Current inventory level |
| `weight` | Integer | Product weight (grams) |
| `dimensions` | String | Product dimensions (LxWxH) |
| `rating` | Decimal | Average customer rating |
| `review_count` | Integer | Number of reviews |
| `is_active` | Boolean | Product availability status |
| `created_at` | Date | Product creation date |

### 🛒 orders.csv
**Order transactions and shipping information**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique order identifier |
| `customer_id` | Integer | Reference to customer |
| `order_date` | Date | Order placement date |
| `status` | String | Order status |
| `payment_method` | String | Payment method used |
| `shipping_address` | String | Shipping street address |
| `shipping_city` | String | Shipping city |
| `shipping_state` | String | Shipping state |
| `shipping_zip` | String | Shipping ZIP code |
| `shipping_cost` | Decimal | Shipping charges |
| `tax_amount` | Decimal | Tax amount |
| `total_amount` | Decimal | Total order value |
| `created_at` | DateTime | Order creation timestamp |

### 📦 order_items.csv
**Individual items within each order**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique order item identifier |
| `order_id` | Integer | Reference to order |
| `product_id` | Integer | Reference to product |
| `product_name` | String | Product name at time of order |
| `quantity` | Integer | Quantity ordered |
| `unit_price` | Decimal | Price per unit |
| `total_price` | Decimal | Total line item value |

### 📢 marketing_campaigns.csv
**Marketing campaign performance data**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique campaign identifier |
| `name` | String | Campaign name |
| `type` | String | Campaign type (Email, Social, PPC, etc.) |
| `start_date` | Date | Campaign start date |
| `end_date` | Date | Campaign end date |
| `budget` | Decimal | Campaign budget |
| `spent` | Decimal | Amount spent |
| `impressions` | Integer | Total impressions |
| `clicks` | Integer | Total clicks |
| `conversions` | Integer | Total conversions |
| `status` | String | Campaign status |

### 🏭 suppliers.csv
**Supplier information and business relationships**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique supplier identifier |
| `name` | String | Supplier company name |
| `contact_person` | String | Primary contact name |
| `email` | String | Supplier email |
| `phone` | String | Supplier phone |
| `address` | String | Supplier address |
| `city` | String | Supplier city |
| `country` | String | Supplier country |
| `payment_terms` | String | Payment terms |
| `rating` | Decimal | Supplier performance rating |
| `is_active` | Boolean | Active supplier status |

### 💰 financial_records.csv
**Income and expense transaction records**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique transaction identifier |
| `date` | Date | Transaction date |
| `type` | String | Income or Expense |
| `category` | String | Transaction category |
| `amount` | Decimal | Transaction amount |
| `description` | String | Transaction description |
| `reference` | String | Reference number |
| `account` | String | Account name |

### 📋 inventory_movements.csv
**Stock movements and inventory adjustments**

| Column | Type | Description |
|--------|------|-------------|
| `id` | Integer | Unique movement identifier |
| `product_id` | Integer | Reference to product |
| `product_name` | String | Product name |
| `movement_type` | String | Type of movement |
| `quantity` | Integer | Quantity moved |
| `date` | Date | Movement date |
| `reference` | String | Reference number |
| `location` | String | Warehouse/store location |
| `notes` | String | Additional notes |

### 📈 daily_metrics.csv
**Daily business KPIs and performance metrics**

| Column | Type | Description |
|--------|------|-------------|
| `date` | Date | Metric date |
| `revenue` | Decimal | Daily revenue |
| `orders` | Integer | Number of orders |
| `new_customers` | Integer | New customer acquisitions |
| `website_visitors` | Integer | Website traffic |
| `conversion_rate` | Decimal | Conversion percentage |
| `avg_order_value` | Decimal | Average order value |
| `cart_abandonment_rate` | Decimal | Cart abandonment percentage |
| `return_rate` | Decimal | Return rate percentage |

---

## 🔗 Data Relationships

### Primary Relationships
- `customers.id` ↔ `orders.customer_id`
- `products.id` ↔ `order_items.product_id`
- `orders.id` ↔ `order_items.order_id`
- `products.id` ↔ `inventory_movements.product_id`

### Business Logic
- **Customer Segmentation:** Based on total_spent and order_count
- **Product Performance:** Tracked through order_items and inventory_movements
- **Financial Tracking:** Revenue from orders, expenses from financial_records
- **Marketing ROI:** Campaign performance vs. customer acquisition

---

## 🚀 Usage Instructions

### 1. **Database Import**
```sql
-- Example PostgreSQL import
COPY customers FROM '/path/to/customers.csv' DELIMITER ',' CSV HEADER;
COPY products FROM '/path/to/products.csv' DELIMITER ',' CSV HEADER;
-- Repeat for all tables
```

### 2. **Excel/Google Sheets**
- Open any CSV file directly in Excel or Google Sheets
- Use "Import Data" feature for better formatting control

### 3. **Python/Pandas**
```python
import pandas as pd

# Load data
customers = pd.read_csv('customers.csv')
products = pd.read_csv('products.csv')
orders = pd.read_csv('orders.csv')

# Analyze data
revenue_by_month = orders.groupby(orders['order_date'].str[:7])['total_amount'].sum()
```

### 4. **Business Intelligence Tools**
- **Tableau:** Import CSV files as data sources
- **Power BI:** Use "Get Data" → "Text/CSV"
- **Looker:** Upload to database first, then connect

---

## 📊 Key Business Insights Available

### 🎯 Customer Analytics
- Customer lifetime value analysis
- Segmentation by spending patterns
- Acquisition channel performance
- Geographic distribution

### 💰 Revenue Analytics
- Monthly/quarterly revenue trends
- Product performance analysis
- Average order value trends
- Seasonal patterns

### 📈 Marketing Analytics
- Campaign ROI analysis
- Channel effectiveness
- Customer acquisition costs
- Conversion funnel analysis

### 📦 Inventory Analytics
- Stock level optimization
- Product velocity analysis
- Supplier performance
- Inventory turnover rates

### 🔮 Predictive Analytics
- Revenue forecasting
- Customer churn prediction
- Inventory demand planning
- Seasonal trend analysis

---

## 🛠️ Technical Specifications

### File Format
- **Encoding:** UTF-8
- **Delimiter:** Comma (,)
- **Quote Character:** Double quote (")
- **Line Ending:** CRLF (Windows)
- **Header Row:** Yes (first row)

### Data Quality
- **Completeness:** 99.9% (minimal null values)
- **Consistency:** Standardized formats across files
- **Accuracy:** Realistic business relationships
- **Timeliness:** 3-year historical data (2022-2024)

### File Sizes
- Total dataset size: ~15 MB
- Largest file: order_items.csv (~8 MB)
- Smallest file: suppliers.csv (~2 KB)

---

## 🔧 Integration with IBIAS Platform

### Supabase Integration
1. Use the provided SQL schema in `/supabase/migrations/`
2. Import CSV data using the admin panel at `/admin/data-import`
3. Enable Row Level Security (RLS) for data protection

### AI Model Training
- **TimesFM:** Use daily_metrics.csv for revenue forecasting
- **Llama 3.3:** Train on customer and product descriptions
- **Sentiment Analysis:** Use product reviews and customer feedback

### Dashboard Integration
- Real-time metrics from daily_metrics.csv
- Customer insights from customers.csv + orders.csv
- Product performance from products.csv + order_items.csv

---

## 📝 Notes

### Data Generation
- All data is synthetically generated for testing purposes
- Customer information is fictional and not based on real individuals
- Business patterns reflect realistic e-commerce scenarios
- Financial data follows standard accounting practices

### Privacy & Security
- No real customer data is included
- All email addresses are fictional
- Phone numbers are randomly generated
- Addresses are generic and non-specific

### Updates
- Dataset can be regenerated using `scripts/generate-csv-files.mjs`
- Modify the script to adjust data volume or characteristics
- Maintain referential integrity when making changes

---

## 🆘 Support

For questions about this dataset or integration with IBIAS:

1. **Documentation:** Check `/docs/IBIAS_AI_Models_Integration_Guide.md`
2. **Admin Panel:** Access `/admin/data-import` for data management
3. **API Endpoints:** Use `/api/dataset/*` for programmatic access
4. **Regeneration:** Run `node scripts/generate-csv-files.mjs` to create new data

---

**Last Updated:** December 2024  
**Version:** 1.0  
**Generated by:** IBIAS Dataset Generator  
**Total Records:** 49,707