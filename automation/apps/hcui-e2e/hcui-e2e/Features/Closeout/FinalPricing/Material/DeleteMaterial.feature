Feature: DeleteMaterial
	Delete priced item and material final pricing

Scenario: Ensure the value of sub-total, total and total cost is correct when a priced item is deleted
	Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
	And the estimator navigates to closeout final pricing page
  And the estimator adds tax, overhead, markup
  When the estimator deletes an item from audit trail
  And the estimator navigates to closeout final pricing page
	Then the material subtotals and totals should be calculated correctly

  Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		#| USMech         |
