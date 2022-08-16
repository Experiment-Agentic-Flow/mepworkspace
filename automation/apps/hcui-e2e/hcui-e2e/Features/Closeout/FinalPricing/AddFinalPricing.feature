Feature: AddFinalPricing
	Add Final Pricing

@Ignore
Scenario: Ensure final pricing total labor hours and project total are correct in final pricing after adding new data
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator adds values for existing rental equipment
  And the estimator adds values for existing general expense
  And the estimator adds a new sub-contractor group
  And the estimator adds quote to the group
  And the estimator use quote
	And the estimator navigates to closeout final pricing page
  When the estimator adds tax, overhead, markup 
  Then the totals should be calculated correctly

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
Scenario: Ensure the download estimate works fine
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator adds values for existing rental equipment
  And the estimator adds values for existing general expense
  And the estimator adds a new sub-contractor group
  And the estimator adds quote to the group
	And the estimator navigates to closeout final pricing page
  When the estimator downloads estimate
  Then correct data is displayed in the downloaded estimate
  And correct tabs are shown
  And column headings are correct in bom and drawings tabs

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
