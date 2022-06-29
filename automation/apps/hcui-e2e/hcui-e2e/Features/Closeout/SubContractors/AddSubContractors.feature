Feature: AddSubContractors
    Add sub-contractors tests

Scenario: Adding a new quote
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the user adds values for the new quote
  And the user uses that quote
  Then the subtotal and total should be calculated correctly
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

Scenario: Adding a new sub-contractor group
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the user adds a new sub-contractor group
  And the user adds values for the new quote
  And the user uses that quote
  Then the subtotal and total should be calculated correctly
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
