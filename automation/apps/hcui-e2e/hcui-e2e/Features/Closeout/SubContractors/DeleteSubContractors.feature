Feature: DeleteSubContractors
    Delete sub-contractors tests

Scenario: Delete existing quote
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the user deletes an existing quote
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

Scenario: Delete existing sub-constractor group
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the user deletes an existing sub-constractor group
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

Scenario: Delete newly added quote
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds values for a new quote
  When the user deletes a quote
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

Scenario: Delete newly added sub-contractor group
  Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the user adds a new sub-contractor group
  And the user adds values for the new quote
  When the user deletes a sub-contractor group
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
