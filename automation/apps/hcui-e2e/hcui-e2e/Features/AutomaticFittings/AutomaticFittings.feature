Feature: AutomaticFittings

Scenario: Verify length item with bends in the audit trail
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff length item with bends
  When the estimator navigates to audit trail
  Then the length item and bends should be displayed in the audit trail

  Examples:
  | regionIndustry | 
  | USPro          |
