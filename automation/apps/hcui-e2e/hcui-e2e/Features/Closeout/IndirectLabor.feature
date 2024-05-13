Feature: IndirectLabor

Tests to verify Closeout - Indirect Labor 

Scenario:Add Indirect Labor for Closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff an item and navigates to closeout
  When the estimator adds indirect labor
  Then indirect labor should be calculated based on added value

Examples:
  | regionIndustry |
  | USElec         |
