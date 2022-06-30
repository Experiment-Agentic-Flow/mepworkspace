Feature: DeleteGeneralExpense
    Delete general expenses tests

Scenario: Delete existing general expense
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds values for existing general expense
  When the user deletes an existing general expense
  Then the subtotal and total should be calculated correctly
  And the equipment initial cost and the total equipment cost should be calculated correctly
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

Scenario: Delete newly added general expense
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds a new general expense
  And the user adds values for a new general expense 
  When the user deletes a general expense
  Then the subtotal and total should be calculated correctly
  And the equipment initial cost and the total equipment cost should be calculated correctly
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
