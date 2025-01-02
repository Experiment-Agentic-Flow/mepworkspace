Feature: DuplicateRowAuditTrail

Duplicate a single row from the Audit Trail grid

Scenario:Fullscreen takeoff a count based Item library and Duplicate a Row from Audit Trail grid
 Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Item Library item in Fullscreen Takeoff
  When the estimator selects a single row and attempts to duplicate it
	Then the selcted row is duplicated in the Audit Trail grid

  Examples:
  | regionIndustry |
  | USElec         |


Scenario:Fullscreen takeoff a length based Item library and Duplicate a Row from Audit Trail grid
 Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Item Library item in Fullscreen Takeoff
  When the estimator selects a single row and attempts to duplicate it
	Then the selcted row is duplicated in the Audit Trail grid

  Examples:
  | regionIndustry |
  | USElec         |
