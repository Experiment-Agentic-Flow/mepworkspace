Feature: SearchAndReplace
	Search and replace an item in audit trail

Scenario: Replace a custom item with another custom item
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates few custom items
    When the estimator navigates to audit trail
    And the estimator selects an item to replace and click on replace icon
    And the estimator navigates to custom item tab in search and replace panel
    And the estimator search and selects a custom item to replace and click on Replace Item button
    Then New item should replace the original item in audit trail
    Examples: 
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec          |
        #| USMech         |

@Ignore
Scenario: Replace an item with multiple size
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates few custom items
    When the estimator navigates to audit trail
    And the estimator selects an item to replace and click on replace icon
    And the estimator navigates to custom item tab in search and replace panel
    And the estimator search and selects a custom item to replace selects size and click on Replace Item button
    Then New item should replace the original item in audit trail
    Examples:  
		| regionIndustry |
		| USMech         |
