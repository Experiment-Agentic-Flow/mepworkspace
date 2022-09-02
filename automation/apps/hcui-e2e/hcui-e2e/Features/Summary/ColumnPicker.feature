Feature: Column Picker in Summary
	Show/Hide columns in Summary

@ignore
Scenario: Verify column picker dropdown menu displays with columns checked
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to Summary
	When the estimator clicks on the Show/Hide column icon
	Then a pop-up menu displays with all the column names listed in alphabetical order
	And all the columns are selected by default

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Unselecting a checkbox removes the column
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to Summary
	And the estimator clicks on the Show/Hide column icon
	When the estimator hides a column
	Then the column is not displayed in the summary grid

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Selecting a unchecked checkbox reinstates the column
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to Summary
	And the estimator clicks on the Show/Hide column icon
	And the estimator hides a column
	When the estimator unhides the same column 
	Then the column is displayed in the summary grid

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@Ignore
Scenario: Persisting the column state across sessions
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
	And the estimator navigates to Summary
	And the estimator clicks on the Show/Hide column icon
	And the estimator hides a column
	When the estimator navigates away from and back to the estimate
	And navigates to Summary
	Then the column is not displayed in the summary grid

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |
