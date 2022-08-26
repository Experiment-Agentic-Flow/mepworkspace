Feature: DeleteLabor
	Delete Labor Final Pricing

@Ignore
Scenario: Ensure labor subtotal and total are correct in final pricing after direct labor, breakdown factoring and indirect labor are deleted
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator edits average crew rate
  And the estimator change cost to zero
  And the estimator change global factor to one
  And the estimator deletes indirect labor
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
Scenario: Ensure labor subtotal and total are correct in final pricing when deleting tax, overhead and markup
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
	And the estimator navigates to closeout final pricing page
  When the estimator adds tax, overhead, markup
  And the estimator deletes tax, overhead, markup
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
Scenario: Ensure labor subtotal and total are correct in final pricing when a priced item is deleted
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator deletes an item from audit trail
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
