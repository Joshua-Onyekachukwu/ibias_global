# User Journey Test - Signup to First AI Insights

## Test Objective
Verify the complete user journey from signup to receiving actionable AI insights within 2 minutes.

## Test Steps

### 1. User Registration (30 seconds)
- [ ] Navigate to `/auth`
- [ ] Click "Sign Up" 
- [ ] Enter email and password
- [ ] Submit registration form
- [ ] Verify user is created in Supabase
- [ ] Verify automatic redirect to `/onboarding`

### 2. Fast Onboarding Flow (2 minutes)
#### Step 1: Industry Selection (30 seconds)
- [ ] Verify onboarding page loads with progress bar
- [ ] Verify 4 industry options are displayed with visual cards
- [ ] Select "E-commerce" industry
- [ ] Verify selection is highlighted
- [ ] Click "Continue" button

#### Step 2: Data Source Connection (1 minute)
- [ ] Verify data source selection page loads
- [ ] Verify 4 data source options are displayed
- [ ] Select "Shopify" as data source
- [ ] Verify selection is highlighted
- [ ] Click "Continue" button

#### Step 3: Business Goal Selection (30 seconds)
- [ ] Verify goal selection page loads
- [ ] Verify 4 business goal options are displayed
- [ ] Select "Increase Revenue" goal
- [ ] Verify selection is highlighted
- [ ] Click "Complete Setup" button

### 3. Onboarding Completion (30 seconds)
- [ ] Verify onboarding data is saved to Supabase
- [ ] Verify user profile is updated with `onboarding_completed: true`
- [ ] Verify automatic redirect to `/dashboard`
- [ ] Verify success toast message appears

### 4. Dashboard with AI Insights (30 seconds)
- [ ] Verify dashboard loads successfully
- [ ] Verify AI insights component is displayed
- [ ] Verify insights are customized for e-commerce industry
- [ ] Verify recommendations include revenue optimization
- [ ] Verify insights show estimated lift and implementation time
- [ ] Verify user can interact with insights (expand/collapse)

## Expected Results
- Total time: Under 3 minutes (target: 2 minutes)
- User successfully completes onboarding
- AI insights are relevant to selected industry and goal
- No errors in browser console
- All data is properly saved to Supabase

## Test Data
- **Test Email**: test@ibias.com
- **Test Password**: TestPassword123!
- **Selected Industry**: E-commerce
- **Selected Data Source**: Shopify
- **Selected Goal**: Increase Revenue

## Success Criteria
✅ User can complete the entire journey without errors
✅ Onboarding takes less than 2 minutes
✅ AI insights are relevant and actionable
✅ All data is persisted correctly
✅ User experience is smooth and intuitive

## Test Results
**Date**: [To be filled during test]
**Tester**: [To be filled during test]
**Result**: [PASS/FAIL]
**Notes**: [Any issues or observations]

## Known Issues
- None currently identified

## Future Improvements
- Add automated E2E tests with Playwright or Cypress
- Add performance monitoring for onboarding flow
- Add analytics tracking for onboarding completion rates