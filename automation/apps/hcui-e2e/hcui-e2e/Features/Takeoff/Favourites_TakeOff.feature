Feature: Favourites_TakeOff

A short summary of the feature

Scenario: Create a list in an item list and take off

Given the estimator for <regionIndustry> has logged in
When the estimator creates an item in an item list
And the estimator adds the item to the favourites list
And the estmator take off an item without drawing
Then the item is displayed in the audit trail

Examples:
  | regionIndustry |  
  | USElec         |

 


