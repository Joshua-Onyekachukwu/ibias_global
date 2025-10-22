-- Grant permissions for business data tables to anon and authenticated roles

-- Grant SELECT permissions to anon role for public data access
GRANT SELECT ON customers TO anon;
GRANT SELECT ON products TO anon;
GRANT SELECT ON suppliers TO anon;
GRANT SELECT ON orders TO anon;
GRANT SELECT ON order_items TO anon;
GRANT SELECT ON marketing_campaigns TO anon;
GRANT SELECT ON financial_records TO anon;
GRANT SELECT ON inventory_movements TO anon;
GRANT SELECT ON daily_metrics TO anon;

-- Grant full permissions to authenticated role for user data management
GRANT ALL PRIVILEGES ON customers TO authenticated;
GRANT ALL PRIVILEGES ON products TO authenticated;
GRANT ALL PRIVILEGES ON suppliers TO authenticated;
GRANT ALL PRIVILEGES ON orders TO authenticated;
GRANT ALL PRIVILEGES ON order_items TO authenticated;
GRANT ALL PRIVILEGES ON marketing_campaigns TO authenticated;
GRANT ALL PRIVILEGES ON financial_records TO authenticated;
GRANT ALL PRIVILEGES ON inventory_movements TO authenticated;
GRANT ALL PRIVILEGES ON daily_metrics TO authenticated;

-- Grant sequence permissions for ID generation
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;