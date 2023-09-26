Feature: Link and Unlink Annotation

Tests to verify Link and Unlink Annotation

Scenario: Link a count only Assembly Item with count Annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff without Annotations
  When the estimator link the annotation
  Then the item is linked to the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |


Scenario: Unlink a count only Assembly Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator unlink the annotation to the Count only Assembly
  Then the Count only Assembly is unlinked to the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |
  

 


















  
