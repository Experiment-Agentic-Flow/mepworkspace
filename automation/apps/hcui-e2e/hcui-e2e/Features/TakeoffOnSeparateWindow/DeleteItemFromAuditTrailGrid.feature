Feature: DeleteItemFromAuditTrailGrid

Delete item from audit trail grid in Primary Application Window
and check the annotation is deleted in Primary Drawing Window

Scenario: Estimator deletes a Count based Custom Item in Graphical Takeoff
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Count based Custom item in Graphical Takeoff
   And the estimator clicks on Separate Windows button
   When the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator deletes a Length based Custom Item in Graphical Takeoff
   Given the estimator for <regionIndustry> has logged in
   And the estimator takeoff a Length based Custom item in Graphical Takeoff
   And the estimator clicks on Separate Windows button
   When the estimator clicks on the tab with the Primary Application Window
   And the estimator selects the item in audit trail and click on delete icon
   Then the item is deleted from audit trail
   And the annotation is also deleted from Primary Drawing Window

     Examples:
		  | regionIndustry |
		  | USElec         |
