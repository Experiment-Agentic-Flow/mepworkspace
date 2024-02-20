Feature: SaveAs

As a Vico Next user, I would like to be able to save new view that is available only for me
and that I can select and use any time to quickly restore groupings, sorting, filtering, column order
I need for different type of works with Takeoff Items.

Scenario: Save the current view as a user-defined view.
	Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the Count column from the Default view
	When the estimator clicks the View Options button, and selects the Save As option
  And enters a name for the new view, and clicks the Save View button in the Save New View dialog
  Then the view creation success toast is displayed, and the new view is available in the My Views list
  And the newly created view is selected in the View Selector dropdown, and the Count column is hidden

Scenario: Exit the Save New View dialog without saving
  Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the Count column from the Default view
  When the estimator clicks the View Options button, and selects the Save As option
  And enters a name for the new view, and clicks the Cancel button in the Save New View dialog
  Then the new view is not created and is not available in the list of available views
  But the Count column is still hidden from the Default view
  And the Edited text is displayed next to the Default view in the View Selector dropdown

Scenario: When there are no modifications to the current view, the "Save As" option should be inactive.
  Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  When the estimator clicks the View Options button
  Then the Save As option is disabled


Scenario: Modifications to the system view cannot be saved
	Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And hidden the Count column from the Default view
  When the estimator clicks the View Options button
  Then the Save Changes option is disabled


Scenario: Save any modifications made to the current user-defined view
  Given the estimator for LcSelenium has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  And removed the ItemType grouping from the default view, and saved it as a new view
  And hidden the Count column from the Default view
  When the estimator clicks the View Options button, and selects the Save Changes option
  Then the view changes are saved, and the view changes success toast is displayed
