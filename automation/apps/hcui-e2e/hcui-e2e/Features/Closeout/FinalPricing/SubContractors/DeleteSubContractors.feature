Feature: DeleteSubContractors
	Delete Sub-contractors Final Pricing

@Ignore
Scenario: Ensure the final pricing sub-total and total are correct after quote is deleted
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator deletes used quote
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
Scenario: Ensure the final pricing sub-total and total are correct after sub-contractor group is deleted
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator deletes a sub-contractor group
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
Scenario: Ensure sub-contractor subtotal and total are correct in final pricing when deleting tax, overhead and markup
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator adds tax, overhead, markup
  When the estimator deletes tax, overhead, markup
  And the estimator navigates to closeout final pricing page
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
