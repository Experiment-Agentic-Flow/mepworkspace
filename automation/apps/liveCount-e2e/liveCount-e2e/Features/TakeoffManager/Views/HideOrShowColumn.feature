Feature: HideOrShowColumn

As an estimator, I would like to be able to select which columns are shown
and which columns are hidden in the Takeoff Manager Table,
so that only relevant data is displayed.

Scenario: Hide a column from the current view
	Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And the estimator clicks on the Column options
  And moves the desired column from the visible list to the hidden list
  When applies the changes by clicking on the Apply Changes button
  Then the moved column should be hidden from the current view
