Feature: EditSubContractors
	Edit Sub-contractors Final Pricing

@Ignore
Scenario: Ensure the final pricing sub-total and total of the sub-contractor are correct when lumpsum is changed
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator edits values for an existing quote
  When the estimator navigates to closeout final pricing page
  Then the subtotal and total should be calculated correctly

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
Scenario: Ensure the final pricing sub-total and total of the sub-contractor are correct when tax, overhead, markup are changed
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator adds tax, overhead, markup
  And the estimator edits tax, overhead, markup
  When the estimator navigates to closeout final pricing page
  Then the subtotal and total should be calculated correctly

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
