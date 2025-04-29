@ignore
Feature: DiscardChanges

As an estimator, I would like to be able to discard all the changes I made to the current view,
so the changes are not saved,
and the Takeoff Manager grid reverts back to the original state of the current view.
Created bug HON-29582

@ignore
Scenario: Discard Changes
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the ItemType column from the Default view
  When the estimator clicks the View Options button, and selects the Discard Changes button
  And clicks the Discard Changes button in the confirmation dialog
  Then the Item Type column is visible in the Default view
  And the Edited text is not visible next to the view name in the View Selector dropdown
  And the Edited text is not visible next to the current view name listed in the View Selector dropdown menu

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


Scenario: Cancel Discard Changes
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the ItemType column from the Default view
  When the estimator clicks the View Options button, and selects the Discard Changes button
  And clicks the Cancel button in the confirmation dialog
  Then the ItemType column is still hidden from the Default view
  And the Edited text remains visible next to the view name in the View Selector dropdown
  And the Edited text remains visible next to the current view name listed in the View Selector dropdown menu

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
