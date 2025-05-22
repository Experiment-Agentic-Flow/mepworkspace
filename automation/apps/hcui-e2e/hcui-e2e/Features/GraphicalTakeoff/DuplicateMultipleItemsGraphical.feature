Feature: DuplicateMultipleItemsGraphical

Allow the estimator to select multiple items in the Audit Trail and duplicate the items at once
// Tests under ignore tag till HON-32511 is fixed
@ignore
Scenario:Multi Duplicate a count based Custom Library and a length based Trimble Assembly with existing WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Item Library item in Graphical Takeoff with WBS data
  And the estimator takeoff a Length only Assembly in Graphical Takeoff with WBS data
  When the estimator selects all items to multi duplicate with existing WBS
  Then the selected items are duplicated in audit trail

  Examples:
  | regionIndustry |
  | USElec         |
@ignore
Scenario:Multi Duplicate a length based Custom Library and a count based Trimble Assembly with existing WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length based Item Library item in Graphical Takeoff with WBS data
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff with WBS data
  When the estimator selects all items to multi duplicate with existing WBS
  Then the selected items are duplicated in audit trail


  Examples:
  | regionIndustry |
  | USElec         |
@ignore
Scenario:Multi Duplicate a count based Custom Library and a count only Trimble Assembly with new selected WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count based Item Library item in Graphical Takeoff
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff with WBS data
  When the estimator selects all items to multi duplicate with new WBS in graphical
  Then the selected items are duplicated in audit trail with new WBS

   Examples:
  | regionIndustry |
  | USElec         |

Scenario:Multi Duplicate by filtering the Drawings
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly in Graphical Takeoff with multiple Drawings
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff with WBS data
  When the estimator duplicates by selecting another drawing during filtering
  Then the selected items are duplicated in audit trail with new drawing

    Examples:
  | regionIndustry |
  | USElec         |
