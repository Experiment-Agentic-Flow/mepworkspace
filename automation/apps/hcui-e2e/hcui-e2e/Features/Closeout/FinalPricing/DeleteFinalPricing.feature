Feature: DeleteFinalPricing
	Delete Final Pricing

@Ignore
Scenario: Ensure final pricing total labor hours and project total are correct when tax, overhead, markup are deleted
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
  And the estimator adds tax, overhead, markup
  When the estimator deletes tax, overhead, markup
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
