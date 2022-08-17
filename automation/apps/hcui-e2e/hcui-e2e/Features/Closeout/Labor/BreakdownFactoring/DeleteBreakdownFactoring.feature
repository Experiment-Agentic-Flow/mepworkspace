Feature: DeleteBreakdownFactoring
	Simple calculator for adding two numbers

@Ignore
Scenario: Make global factor one in breakdown factoring
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  When the estimator change global factor to one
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
Scenario: Delete drawing factor in breakdown factoring
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and drawing factor
	When the estimator deletes drawing factor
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
Scenario: Delete work breakdown factor in breakdown factoring
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and work breakdown factor
	When the estimator delets work breakdown factor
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
Scenario: Delete takeoff and check breakdown factoring
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
	When the estimator deletes a takeoff item
  And the estimator reviews breakdown factoring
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
