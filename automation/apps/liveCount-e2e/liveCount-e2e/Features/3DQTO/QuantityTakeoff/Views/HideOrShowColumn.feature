@ignore
Feature: HideOrShowColumn

As an estimator, I would like to be able to select which columns are shown
and which columns are hidden in the Takeoff Manager Table,
so that only relevant data is displayed.

Scenario: Hide a column from the current view
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  When the estimator clicks the Column Options button, and moves the ItemType field from the Visible list to the Hidden list
  And clicks the Apply Changes button
  Then the ItemType column should be removed from the current view
  And the current view should turn to Edited state

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
