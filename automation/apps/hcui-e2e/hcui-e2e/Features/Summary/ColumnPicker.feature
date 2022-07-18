Feature: Column Picker in Summary
	Show/Hide columns in Summary

@ignore
Scenario: Verify column picker dropdown menu displays with columns checked
Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to Summary
When the estimator clicks on the Show/Hide column icon
Then a dropdown menu displays with all the column names listed in alphabetical order
  And the list of columns will display checked by default 

| Catalogue Number | Discount Multiplier | Item Description | Item Type | Labour (hrs) | Manufacturer | Net Price | Price | Price / Labour Unit | Quantity | Quote Request | Size | Supplier | Total Labour (Hrs) | Total Price |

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
When the estimator unselects a checkbox
Then Correct column is removed from Summary grid
		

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
  And the estimator unselects a checkbox
When the estimator selects an unchecked checkbox
Then Correct column is displayed in the Summary grid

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
  And the estimator unselects a checkbox
When the estimator selects opens another estimate
  And navigates to Summary
Then the Summary grid does not contain the unselected column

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
