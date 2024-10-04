Feature: DeleteView

As an estimator, I would like to be able to delete a view preset that is not needed anymore.
@ignore
Scenario: Delete a user-defined view
	Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And sort the ItemType from the default view, and saved it as a new view
	When the estimator clicks the View Options button, and selects the Delete View option
  And clicks the Delete View button in the confirmation dialog
  Then the delete view confirmation toast is displayed
  And the default view is displayed, and the view is removed from the list of available views

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |

Scenario: If the current view is a system view, the "Delete View" option should be disabled
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  When the estimator clicks the View Options button
  Then the Delete View option is disabled

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |
