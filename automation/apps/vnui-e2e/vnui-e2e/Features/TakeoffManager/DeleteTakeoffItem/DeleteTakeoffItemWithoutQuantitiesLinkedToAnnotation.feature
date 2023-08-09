Feature: DeleteTakeoffItemWithoutQuantitiesLinkedToAnnotation

Scenario: Estimator should delete a Takeoff Item that does not have annotations linked
	Given the estimator is on the graphical takeoff page
  When the estimator clicks the Add Takeoff button
  And enters the Takeoff Item details
  * clicks the Create Takeoff button
  * the estimator selects the item in the Takeoff Manager Table and click on delete icon
  Then the item is deleted from the Takeoff Manager Table with a success toast message
  And the Takeoff Manager Table does not contain the item

  Examples:
    | estimator  |
    | VnQATest1  |
