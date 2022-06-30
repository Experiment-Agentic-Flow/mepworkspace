Feature: AddGeneralExpense
    Add general expenses tests

Scenario: Add values for existing general expense
	Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
	When the user adds values for existing general expense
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

Scenario: Add new general expense
  Given the user has created an estimate in a project
  And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  When the user adds a new general expense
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
