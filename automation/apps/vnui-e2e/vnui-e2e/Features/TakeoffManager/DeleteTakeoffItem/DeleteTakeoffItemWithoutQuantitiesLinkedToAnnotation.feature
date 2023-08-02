Feature: DeleteTakeoffItemWithoutQuantitiesLinkedToAnnotation

A short summary of the feature

@tag1
Scenario: Estimator should delete a Takeoff Item that does not have annotations linked
  Given the <estimator> has logged in
	And the estimator is on the graphical takeoff page
  When the estimator selects the item in the Takeoff Manager Table and click on delete icon
  Then the item is deleted from the Takeoff Manager Table
  And the Takeoff Manager Table does not contain the item

  Examples:
    | estimator  |
    | VnQATest1  |
