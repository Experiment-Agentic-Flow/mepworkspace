Feature: CompanyWBS

Tests to verify Company WBS

Scenario:Add Tag to Company WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to My Content - Work Breakdown
  When the estimator adds new tag
  Then tag should be added in the grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario:Delete Tag from Company WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to My Content - Work Breakdown
  And the estimator adds new tag
  When the estimator deletes the tag
  Then tag should be deleted from the grid

Examples:
  | regionIndustry |
  | USElec         |


Scenario:Takeoff an item with added WBS
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to My Content - Work Breakdown
  And the estimator adds new tag
  When the estimator takeoff a count based custom item with wbs
  Then the count based custom item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |
