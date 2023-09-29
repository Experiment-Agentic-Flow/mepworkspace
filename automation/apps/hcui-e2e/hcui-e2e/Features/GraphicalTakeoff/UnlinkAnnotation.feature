Feature: Unink Annotation

Tests to verify Unlink Annotation

Scenario: Unlink a count only Assembly Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator unlink the annotation
  Then the item is unlinked to the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |
