Feature: AutomaticFittings

@p1 @quantum
Scenario: Verify length item with bends in the audit trail
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  When the estimator takeoff length item with bends
  Then the length item and bends should be displayed in the audit trail

  Examples:
  | regionIndustry | 
  | USPro          |
