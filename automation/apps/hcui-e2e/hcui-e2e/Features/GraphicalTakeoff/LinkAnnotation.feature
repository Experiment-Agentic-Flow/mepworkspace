@Ignore
#This feature file has been ignored due to a bug HON-30102
Feature: Link Annotation

Tests to verify Link Annotation

Scenario: Link a count only Assembly Item with count Annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff without Annotations
  When the estimator link the annotation
  Then the count based item is linked to the annotation
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Length only Assembly Item with length Annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly item in Graphical Takeoff without Annotations
  When the estimator link the annotation
  Then the length based item is linked to the annotation
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Link a Length and Count Assembly Item with length Annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff without Annotations
  When the estimator link the annotation
  Then the length and count based item is linked to the annotation
  
Examples:
  | regionIndustry |
  | USElec         |

 Scenario: Link a Length based Trade Service Item with length Annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Trade Service item in Graphical Takeoff without Annotations
  When the estimator link the annotation
  Then the length based item is linked to the annotation
  
Examples:
  | regionIndustry |
  | USElec         |


  

 


















  
