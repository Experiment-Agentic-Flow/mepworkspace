Feature: DeleteGeneralExpense
	Delete General Expenses Final Pricing

@Ignore
Scenario: Ensure general expense subtotal and total are correct in final pricing deleting adjustment
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for existing general expense
  And the estimator navigates to closeout final pricing page
  And the estimator adds adjustment
  When the estimator deletes adjustment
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
Scenario: Ensure general expense subtotal and total are correct in final pricing when deleting tax, overhead and markup
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for existing general expense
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

@Ignore
Scenario: Ensure general expense subtotal and total are correct in final pricing after deleting existing general expense
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds values for existing general expense
  When the estimator deletes a general expense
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
