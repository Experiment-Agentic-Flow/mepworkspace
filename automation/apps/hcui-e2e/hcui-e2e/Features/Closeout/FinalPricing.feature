Feature: FinalPricing

Tests to verify Closeout - Final Pricing

Scenario:Add Adjustment to General Expenses 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Final Pricing page after takenoff an item and added general expenses
  When the estimator adds an adjustment to general expenses
  Then all totals should be calculated correctly updated

Examples:
  | regionIndustry |
  | USElec         |
