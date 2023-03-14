Feature: Item library Take off
Extended test cases from ItemLibrary to Take off screen
   
  @ItemLibraryTakeOff
Scenario: Take off an item from ItemLibrary's item list
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an item list after login
  And the estimator adds an item to the item list
  And the item is added to the item list
  And the estimator has created an estimate in a project
  When the estimator selects an option to continue without drawing
  And the estimator selects for Item Library
  And the estimator take off the item list
  Then the item list is displayed in the audit trail  

Examples:
  | regionIndustry |
	#	| CAElec         |    
  | USElec         |


