Feature: EditGeneralExpense
    Edit general expense tests

Scenario: Edit values for existing general expense
  Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
	And the user adds values for existing general expense
  When the user edits the quantity for existing general expense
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

Scenario: Edit by adding a new general expense
  Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
	And the user adds values for existing general expense
  When the user edits by adding a new general expense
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
