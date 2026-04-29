Feature: Unink Annotation

Tests to verify Unlink Annotation

Scenario: Unlink a count only Assembly Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator unlink the annotation in the graphical-takeoff window
  Then the count based item is unlinked from the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Unlink a length only Assembly Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly item in Graphical Takeoff
  When the estimator unlink the annotation in the graphical-takeoff window
  Then the length based item is unlinked from the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |

@p1 @willow
Scenario: Unlink a length and count Assembly Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
  When the estimator unlink the annotation in the graphical-takeoff window
  Then the length and count based item is unlinked from the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |

@p1 @willow
Scenario: Unlink a length based Trade Service Item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Trade Service item in Graphical Takeoff
  When the estimator unlink the annotation in the graphical-takeoff window
  Then the length based item is unlinked from the annotation
  
  Examples:
  | regionIndustry |
  | USElec         |
