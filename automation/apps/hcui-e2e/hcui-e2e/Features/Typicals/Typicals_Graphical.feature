Feature: Typicals_Graphical

Tests to verify typicals functionality in graphical estimate

Scenario:Takeoff length based trade service item with bends
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Trade Service item with bends in Graphical Takeoff
  Then the item created with bends in audit trail

Examples:
  | regionIndustry |
  | USPro          |
