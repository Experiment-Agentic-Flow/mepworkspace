Feature: AddItemsWithWBS
	Add items with WBS tags

Scenario: Create an item with WBS
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    When the estimator creates and commits a custom item with WBS1
    Then Line item is created with WBS values associated to it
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

Scenario: WBS values are retained in the slider across different takeoff
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    When the estimator creates and commits a custom item with WBS2
    Then WBS values are retained in the sliders across different takeoff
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
