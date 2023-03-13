Feature: WBSCloseoutFeature
	Closeout - Labour - WBS breakdown

@Ignore
Scenario: WBS breakdown factoring
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates and commits a custom item with WBS
    When the estimator navigates to closeout labout breakdown factoring and add wbs breakdown
    Then Should able to factor by each tag used in the selected WBS category
    And Calculations should work properly 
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
