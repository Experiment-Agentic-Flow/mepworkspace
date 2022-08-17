Feature: AddSubContractors
	Add Sub-contractors Final Pricing

@Ignore
Scenario: Ensure the final pricing sub-total and total are correct when a sub-contractor group with a quote is added
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds quote to the group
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
Scenario: Ensure the final pricing sub-total and total are correct when lumpsum is entered and the quote is used
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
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
Scenario: Ensure the final pricing sub-total and total are correct when one more quote with lumpsum is added to the group and this quote is not used
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator adds values for a new quote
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
Scenario: Ensure the final pricing sub-total and total are correct when one more quote with lumpsum is added to the group and the quote is used
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator adds values for a new quote
  And the estimator use quote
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
Scenario: Ensure the final pricing sub-total and total are correct when tax, overhead and markup, adjustment are entered and the quote is used
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator adds tax, overhead, markup
  When the estimator navigates to closeout final pricing page
  And the estimator adds adjustment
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
Scenario: Ensure the view link works fine
	Given the estimator for <regionIndustry> has logged in 
	And the estimator has created an estimate in a project
  And the estimator has selected to continue without drawing
  And the estimator adds a new sub-contractor group
  And the estimator adds values for a new quote
  And the estimator use quote
  And the estimator navigates to closeout final pricing page
	When the estimator clicks the view link
	Then sub contractors page is displayed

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
