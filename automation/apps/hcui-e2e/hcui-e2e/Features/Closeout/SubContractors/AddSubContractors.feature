Feature: AddSubContractors
    Add sub-contractor tests

@Ignore
Scenario: Adding a new quote
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  When the estimator adds values for a new quote
  And the estimator use quote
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

@Ignore
Scenario: Adding a new sub-contractor group
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  When the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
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
