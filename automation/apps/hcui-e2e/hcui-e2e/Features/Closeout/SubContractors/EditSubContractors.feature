Feature: EditSubContractors
    Edit sub-contractor tests

Scenario: Edit values for existing quote
  Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the user adds a new sub-contractor group
  And the user adds values for a new quote
  And the user use that quote
  When the user edits values for an existing quote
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

Scenario: Edit by adding a new quote
  Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the user adds a new sub-contractor group
  And the user adds values for a new quote
  And the user use that quote
  When the user edits values for a new quote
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

Scenario: Edit by switching between two quotes
  Given the user for <regionIndustry> has logged in 
	And the user has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the user adds a new sub-contractor group
  And the user adds values for a new quote
  And the user use that quote
  When the user adds values for a new quote
  And the user use that quote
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
