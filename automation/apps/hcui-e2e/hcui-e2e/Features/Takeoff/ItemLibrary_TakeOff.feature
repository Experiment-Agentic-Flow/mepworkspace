Feature: Item Take off
   
Scenario: Create an item in an item list and take off

Given the estimator for <regionIndustry> has logged in
When the estimator creates an item in an item list
And the estmator take off an item without drawing
Then the item is displayed in the audit trail


Examples:
  | regionIndustry |
	#	| CAElec         |    
  | USElec         |


Scenario: Create an item in a folder and take off

Given the estimator for <regionIndustry> has logged in
When the estimator creates an item in a folder
And the estmator take off an item without drawing
Then the item is displayed in the audit trail


Examples:
  | regionIndustry |
	#	| CAElec         |    
  | USElec         |


