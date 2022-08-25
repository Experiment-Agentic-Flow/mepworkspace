Feature: AddCalculatedCrewRate

@Ignore
Scenario: Add calculated crew rate in direct labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item
  And the estimator navigates to closeout labor page
	When the estimator adds calculated crew rate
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
Scenario: Add takeoff and calculated crew rate in direct labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds calculated crew rate
  And the estimator reviews direct labor
	When the estimator takeoff searched item and adds calculated crew rate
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
