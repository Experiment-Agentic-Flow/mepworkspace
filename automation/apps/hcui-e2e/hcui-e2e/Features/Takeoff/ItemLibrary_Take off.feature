Feature: Item library Take off

To Add Items in Item List from ItemLibrary and verify in the Audit Trail grid after Takeoff
   
@ItemLibraryTakeOff
Scenario: Take off an item from ItemLibrary's item list
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item list after login
  And the estimator adds an item to the item list
  And the item is added to the item list
  And the estimator has created an estimate in a project
  And the estimator selects an option to continue without drawing
  And the estimator selects for Item Library
  And the estimator take off the item list
  Then the item list is displayed in the audit trail

Examples:
  | regionIndustry |
	#	| CAElec         |    
  | USElec         |


