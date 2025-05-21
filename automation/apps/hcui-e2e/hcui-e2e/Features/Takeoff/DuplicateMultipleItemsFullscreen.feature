Feature: DuplicateMultipleItemsFullscreen

Duplicate multiple items in fullscreen
// Tests under ignore tag till HON-32511 is fixed
@ignore
Scenario: Multi Duplicate a set of Item Library and Trimble Assembly (count and length) with existing values (WBS)
	Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a count based Item Library item in Fullscreen Takeoff
   And the estimator takeoff a Length only Assembly item in Fullscreen Takeoff with WBS data
	 When the estimator selects all items to multi duplicate with existing WBS
	 Then the selected items are duplicated in audit trail in fullscreen

Examples:
  | regionIndustry |
  | USElec         |
@ignore
Scenario:Multi Duplicate a set of Item Library and Trimble Assembly (length and count) with existing values (WBS)
  Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a length based Item Library item in Fullscreen Takeoff
   And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff with WBS
	 When the estimator selects all items to multi duplicate with existing WBS
	 Then the selected items are duplicated in audit trail in fullscreen

Examples:
  | regionIndustry |
  | USElec         |
@ignore
Scenario:Multi Duplicate a set of Item Library and Trimble Assembly (length and count & length) with new values (WBS)
  Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a length based Item Library item in Fullscreen Takeoff
   And the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff with WBS
	 When the estimator selects all items to multi duplicate with new WBS
	 Then the selected items are duplicated in audit trail with the new WBS

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Multi Duplicate by filtering the WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff with new WBS
  And the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff with WBS
  When the estimator duplicates by selecting another wbs during filtering
  Then the selected items are duplicated in audit trail with the new WBS filtered

  Examples:
  | regionIndustry |
  | USElec         |
