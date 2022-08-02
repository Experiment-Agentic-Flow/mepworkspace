Feature: EditLabor
	Edit Labor Final Pricing

@Ignore
Scenario: Ensure labor subtotal and total are correct in final pricing after average crew rate is edited
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the user adds values for general foreman in indirect labor
  And the user edits average crew rate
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the user adds values for general foreman in indirect labor
  And the user adds calculated crew rate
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the user adds values for general foreman in indirect labor
  And the user edits global factor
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the estimator adds global factor
  And the user adds values for general foreman in indirect labor
  And the user adds work breakdown factor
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the user adds global factor and work breakdown factor
  And the user adds values for general foreman in indirect labor
  And the user delets work breakdown factor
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the user adds global factor and work breakdown factor
  And the user adds values for general foreman in indirect labor
  And the user adds values for a new indirect labor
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the user adds global factor and work breakdown factor
  And the user adds values for general foreman in indirect labor
  And the user deletes indirect labor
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
	Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator takeoff searched item and adds average crew rate
  And the user adds global factor and work breakdown factor
  And the user adds values for general foreman in indirect labor
  And the user edits labor hours in summary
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
