Feature: DeleteCalculatedCrewRate

@Ignore
Scenario: Make cost zero for calculated crew rate in direct labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds calculated crew rate
  And the estimator reviews direct labor
	When the estimator change cost to zero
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
Scenario: Delete takeoff and check calculated crew rate in direct labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds calculated crew rate
	When the estimator deletes a takeoff item
  And the estimator reviews direct labor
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
