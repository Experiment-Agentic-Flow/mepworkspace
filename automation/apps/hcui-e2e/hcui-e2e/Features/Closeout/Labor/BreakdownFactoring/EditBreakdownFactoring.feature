Feature: EditBreakdownFactoring
	Simple calculator for adding two numbers

@Ignore
Scenario: Edit global factor in breakdown factoring
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  When the estimator edits global factor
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
Scenario: Edit drawing factor in breakdown factoring
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and drawing factor
	When the estimator edits drawing factor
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
Scenario: Edit work breakdown factor in breakdown factoring
  Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and work breakdown factor
	When the estimator edits work breakdown factor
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
Scenario: Edit takeoff and global factor in breakdown factoring
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
	When the estimator edits labor hours in summary
  And the estimator edits global factor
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
