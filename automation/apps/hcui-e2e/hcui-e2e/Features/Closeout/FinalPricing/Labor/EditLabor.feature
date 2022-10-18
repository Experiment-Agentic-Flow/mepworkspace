Feature: EditLabor
	Edit Labor Final Pricing

@Ignore
Scenario: Ensure labor subtotal and total are correct in final pricing after average crew rate is edited
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator edits average crew rate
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
Scenario: Ensure labor subtotal and total are correct in final pricing after switching to calculated crew rate
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator adds calculated crew rate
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
Scenario: Ensure labor subtotal and total are correct in final pricing after global factor is edited
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator edits global factor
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
Scenario: Ensure labor subtotal and total are correct in final pricing after work breakdown is added
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator adds work breakdown factor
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
Scenario: Ensure labor subtotal and total are correct in final pricing after work breakdown is deleted
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and work breakdown factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator delets work breakdown factor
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
Scenario: Ensure labor subtotal and total are correct in final pricing after a new indirect labor is added
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and work breakdown factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator adds values for a new indirect labor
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
Scenario: Ensure labor subtotal and total are correct in final pricing after indirect labor is deleted
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and work breakdown factor
  And the estimator adds values for general foreman in indirect labor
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
Scenario: Ensure labor subtotal and total are correct in final pricing after labor hours is edited
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor and work breakdown factor
  And the estimator adds values for general foreman in indirect labor
  And the estimator edits labor hours in summary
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
