Feature: HideOrShowColumn

As an estimator, I would like to be able to select which columns are shown
and which columns are hidden in the Takeoff Manager Table,
so that only relevant data is displayed.

Scenario:  The estimator should be able to hide a column by deselecting the respective checkbox
	Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And selected Default view from the View Selector dropdown menu
  When the estimator unchecks the checkbox for the Count column in the column picker menu
	Then the Count column should be removed from the current view

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
