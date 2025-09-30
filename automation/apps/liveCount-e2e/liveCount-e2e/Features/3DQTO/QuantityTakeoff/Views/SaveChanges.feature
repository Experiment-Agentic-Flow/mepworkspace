@ignore
Feature: SaveChanges

As an estimator, I would like to be able to save the changes I made to the current view
(groupings, sorting, filtering, column order and column visibility) by overwriting it.

Scenario: Save changes made to the current user-defined view
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And sort the ItemType from the default view, and saved it as a new view
  And hidden the ItemType column from the user-defined view
  When the estimator clicks the View Options button, and selects the Save Changes option
  Then the confirmation message stating that the changes have been saved is displayed, and the Item type column is hidden from the user-defined view
  And the Edited text is not visible next to the view name in the View Selector dropdown
  And the Edited text is not visible next to the current view name listed in the View Selector dropdown menu

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


Scenario: Modifications to the system view cannot be saved
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the ItemType column from the Default view
  When the estimator clicks the View Options button
  Then the Save Changes option is disabled

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
