# 🔐 IBIAS Environment Setup Script (UPDATED)
# This script helps you set up your environment variables securely
# Updated with enhanced security features and credential rotation guidance

Write-Host "🔐 IBIAS Environment Setup" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.local already exists
if (Test-Path ".env.local") {
    Write-Host "⚠️  .env.local already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/N)"
    if ($overwrite -ne "y" -and $overwrite -ne "Y") {
        Write-Host "❌ Setup cancelled." -ForegroundColor Red
        exit 1
    }
}

# Copy template to .env.local
if (Test-Path ".env.local.template") {
    Copy-Item ".env.local.template" ".env.local"
    Write-Host "✅ Created .env.local from template" -ForegroundColor Green
} else {
    Write-Host "❌ .env.local.template not found!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔑 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Edit .env.local and replace placeholder values with your actual credentials"
Write-Host "2. Get Supabase credentials from: https://supabase.com/dashboard"
Write-Host "3. Get OpenAI API key from: https://platform.openai.com/api-keys"
Write-Host "4. Never commit .env.local to version control"
Write-Host ""
Write-Host "📋 Required Credentials:" -ForegroundColor Cyan
Write-Host "- VITE_SUPABASE_URL"
Write-Host "- VITE_SUPABASE_ANON_KEY"
Write-Host "- SUPABASE_SERVICE_ROLE_KEY"
Write-Host "- VITE_OPENAI_API_KEY"
Write-Host "- DATABASE_URL"
Write-Host ""
Write-Host "🔒 Security Reminder:" -ForegroundColor Red
Write-Host "- Keep your credentials secure and private"
Write-Host "- Rotate credentials regularly"
Write-Host "- Never share or commit real credentials"
Write-Host ""
Write-Host "✅ Setup complete! Edit .env.local to add your credentials." -ForegroundColor Green