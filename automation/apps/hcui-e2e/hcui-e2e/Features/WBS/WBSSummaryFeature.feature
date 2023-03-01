Feature: WBSSummaryFeature
	Group by WBS in summary

@Ignore
Scenario: Summary - Group by WBS
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates and commits a custom item with WBS
    When the estimator navigates to summary and group based on WBS
    Then Item is grouped based on WBS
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
