Feature: EditMaterial
	Edit priced item and material final pricing

@Ignore
Scenario: Ensure the default value of sub-total, total and total cost is correct when a priced item is edited
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
  And the estimator navigates to closeout final pricing page
  And the estimator adds tax, overhead, markup
  And the estimator navigates to Summary
	When the estimator changes net price for the item
  And the estimator navigates to closeout final pricing page
	Then final pricing page is displayed
  And the subtotal and total should be calculated correctly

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

@Ignore
Scenario: Ensure the default value of sub-total, total and total cost is correct when a priced item is added and markup is edited
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
  And the estimator navigates to closeout final pricing page
  And the estimator adds tax, overhead, markup
	When the estimator takeoff searched item
  And the estimator navigates to closeout final pricing page
  And the estimator adds material markup
	Then the subtotal and total should be calculated correctly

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
