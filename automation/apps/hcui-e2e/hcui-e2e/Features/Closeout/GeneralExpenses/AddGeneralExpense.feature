Feature: AddGeneralExpense
    Add general expense tests

@Ignore
Scenario: Add values for existing general expense
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
	When the estimator adds values for existing general expense
	Then the subtotal and total should be calculated correctly
  And the general expense initial cost and the total general expense cost should be calculated correctly
  And the project total should be calculated correctly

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
Scenario: Add new general expense
  Given the estimator has created an estimate in a project
  And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  When the estimator adds a new general expense
  And the estimator adds values for a new general expense
  Then the subtotal and total should be calculated correctly
  And the general expense initial cost and the total general expense cost should be calculated correctly
  And the project total should be calculated correctly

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
