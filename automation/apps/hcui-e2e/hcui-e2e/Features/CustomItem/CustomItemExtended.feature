Feature: CustomItemExtended
	 Custom Item Extended Functionality

Scenario: Estimator edits custom item values
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates a custom item
	When the estimator edits custom item values 
	Then the custom item values are updated in custom items page grid
    And the custom item values are updated in audit trail page grid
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

Scenario: Estimator deletes custom item 
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates a custom item
	When the estimator navigates to audit trail
    And the estimator selects the custom item and click on delete icon
    Then the custom item is deleted from audit trail
    And the custom item is deleted in custom items page
	   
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

Scenario: Estimator retakeoff custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates a custom item
	When the estimator selects a custom item and click on takeoff button enters quantity to retakeoff item
	Then the custom item is committed again in audit trail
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
