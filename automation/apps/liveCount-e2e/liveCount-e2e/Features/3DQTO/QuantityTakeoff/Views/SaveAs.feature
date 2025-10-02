@ignore
Feature: SaveAs

As a Vico Next user, I would like to be able to save new view that is available only for me
and that I can select and use any time to quickly restore groupings, sorting, filtering, column order
I need for different type of works with Takeoff Items.

Scenario: Exit the Save New View dialog without saving
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the ItemType column from the Default view
  When the estimator clicks the View Options button, and selects the Save As option
  And enters a name for the new view, and clicks the Cancel button in the Save New View dialog
  Then the new view is not created and is not available in the list of available views
  But the ItemType column is still hidden from the Default view
  And the Edited text remains visible next to the view name in the View Selector dropdown

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


Scenario: Save the current view as a user-defined view
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the ItemType column from the Default view
  When the estimator clicks the View Options button, and selects the Save As option
  And enters a name for the new view, and clicks the Save View button in the Save New View dialog
  Then the view creation success toast is displayed, and the new view is available in the My Views list
  And the newly created view is selected in the View Selector dropdown, and the Item type column is hidden

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |



@ignore
Scenario: When there are no modifications to the current view, the "Save As" option should be inactive.
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  When the estimator clicks the View Options button
  Then the Save As option is disabled

Examples:
  | regionIndustry |
  | LcQaVenkat     |
