Feature: ReplaceEmptySizeItem

To Replace all instances of Trade Service item with an empty size Custom item and ItemLibrary item and then verify in the Audit Trail

@p1 @quantum
Scenario: Replace Trade Service item with empty size Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an empty size item library item in an item list
  And the estimator takeoff multiple instance count based trade service item
  When the estimator choose to replace Trade service item with empty size Item Library item
  Then the Trade service item should replace with the empty size Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

@p1 @quantum
Scenario: Replace Trade Service item with empty size Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff no size trade service item
  And the estimator creates and commits a empty size Custom item
  When the estimator choose to replace Trade service item with empty size Custom item
  Then the Trade service item should replace with the empty size Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |
