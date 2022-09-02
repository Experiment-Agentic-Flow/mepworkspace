Feature: AddLabor
	Add Labor Final Pricing

@Ignore
Scenario: Ensure labor subtotal and total are correct in final pricing after adding new data
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
	When the estimator navigates to closeout final pricing page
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

@Ignore
Scenario: Ensure labor subtotal and total are correct in final pricing in final pricing when tax, overhead and markup are added
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
	When the estimator navigates to closeout final pricing page
  And the estimator adds tax, overhead, markup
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

@Ignore
Scenario: Ensure the view link works fine for Direct Labor in Labor section
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
	And the estimator navigates to closeout final pricing page
	When the estimator clicks the view link
	Then labor page is displayed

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
