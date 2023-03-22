Feature: Favourites_TakeOff
 
Scenario: Create a Favorite item and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator adds the item to the favourites list
  And the estimator take off a favorites item
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

 


