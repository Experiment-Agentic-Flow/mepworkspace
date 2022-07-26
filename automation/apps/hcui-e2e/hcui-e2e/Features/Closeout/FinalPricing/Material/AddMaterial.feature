Feature: AddMaterial
	Add new priced item and material final pricing

Scenario: Ensure the default value of subtotal, total and total cost is correct when a priced item is added
	Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
	When the estimator navigates to closeout final pricing page
	Then final pricing page is displayed
  And the material subtotals and totals should be calculated correctly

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

Scenario: Ensure the subtotal, total and total cost is correct when tax, overhead and markup are entered
	Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
	When the estimator navigates to closeout final pricing page
  And the estimator adds tax, overhead, markup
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

Scenario: Ensure the subtotal, total and total cost is correct when takeoff item is added after markup is entered
	Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
  And the estimator navigates to closeout final pricing page
  And the estimator adds material markup
	When the estimator takeoff searched item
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

Scenario: Ensure the view link works fine
	Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item
  And the estimator navigates to closeout final pricing page
	When the estimator clicks the view link
	Then summary page is displayed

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
