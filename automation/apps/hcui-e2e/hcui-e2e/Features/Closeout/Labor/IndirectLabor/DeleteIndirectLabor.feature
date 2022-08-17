Feature: DeleteIndirectLabor

@Ignore
Scenario: Delete an existing indirect labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator navigates to closeout labor page
  And the estimator adds values for general foreman in indirect labor
	When the estimator deletes indirect labor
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
Scenario: Delete newly added indirect labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator navigates to closeout labor page
  And the estimator adds values for general foreman in indirect labor
  And the estimator adds values for a new indirect labor
	When the estimator deletes indirect labor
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
Scenario: Delete takeoff and check indirect labor
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item
  And the estimator navigates to closeout labor page
  And the estimator adds values for general foreman in indirect labor
	When the estimator deletes a takeoff item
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
