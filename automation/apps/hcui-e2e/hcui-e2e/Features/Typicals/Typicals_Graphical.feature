@Ignore
Feature: Typicals_Graphical

Tests to verify typicals functionality in graphical estimate

Scenario: Create Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  When the estimator creates typical with length items and bends
  Then created typicals should be displayed in audit trail grid

Examples:
  | regionIndustry | 
  | USPro          | 
