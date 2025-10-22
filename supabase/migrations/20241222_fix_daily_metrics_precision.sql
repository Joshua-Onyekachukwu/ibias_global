-- Fix numeric field precision for daily_metrics table
-- The default numeric type in PostgreSQL has very high precision, but we need to ensure it can handle our data

-- Update the numeric columns to have explicit precision and scale
ALTER TABLE daily_metrics 
  ALTER COLUMN revenue TYPE NUMERIC(12,2),
  ALTER COLUMN conversion_rate TYPE NUMERIC(5,2),
  ALTER COLUMN avg_order_value TYPE NUMERIC(10,2),
  ALTER COLUMN cart_abandonment_rate TYPE NUMERIC(5,2),
  ALTER COLUMN return_rate TYPE NUMERIC(5,2);

-- Add a comment to document the precision
COMMENT ON COLUMN daily_metrics.revenue IS 'Revenue in dollars with 2 decimal places, max 999,999,999.99';
COMMENT ON COLUMN daily_metrics.conversion_rate IS 'Conversion rate as percentage with 2 decimal places, max 999.99';
COMMENT ON COLUMN daily_metrics.avg_order_value IS 'Average order value in dollars with 2 decimal places, max 99,999,999.99';
COMMENT ON COLUMN daily_metrics.cart_abandonment_rate IS 'Cart abandonment rate as percentage with 2 decimal places, max 999.99';
COMMENT ON COLUMN daily_metrics.return_rate IS 'Return rate as percentage with 2 decimal places, max 999.99';