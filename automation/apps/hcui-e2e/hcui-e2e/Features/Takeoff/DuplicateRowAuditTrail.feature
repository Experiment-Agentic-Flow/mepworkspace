@Ignore
Feature: DuplicateRowAuditTrail

Duplicate a single row from the Audit Trail grid

Scenario:Fullscreen takeoff a count based Item library and Duplicate a Row from Audit Trail grid
 Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Item Library item in Fullscreen Takeoff
  When the estimator selects a single row and attempts to duplicate it
	Then the selected row is duplicated in the Audit Trail grid

  Examples:
  | regionIndustry |
  | USElec         |


Scenario:Fullscreen takeoff a length based Item library and Duplicate a Row from Audit Trail grid
 Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Item Library item in Fullscreen Takeoff
  When the estimator selects a single row and attempts to duplicate it
	Then the selected row is duplicated in the Audit Trail grid

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Graphical takeoff a count based Assembly and Duplicate Row with edited count and WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator selects a single row to duplicate and edits the count along with wbs 
  Then the selected row is duplicated in audit trail with edited count and wbs

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario:Graphical takeoff a length based Assembly and Duplicate Row with edited length and Drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly in Graphical Takeoff with multiple Drawings
  When the estimator selects a single row to duplicate and edits the length along with Drawing
  Then the selected row is duplicated in audit trail with edited length and drawing


  Examples:
  | regionIndustry |
  | USElec         |

  @ignore
  Scenario:Graphical takeoff a length and count based Assembly and Duplicate Row with edited Quantity
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
  When the estimator selects a single row to duplicate and edits the LnC
  Then the selected row is duplicated in audit trail with edited length and count

   Examples:
  | regionIndustry |
  | USElec         |
