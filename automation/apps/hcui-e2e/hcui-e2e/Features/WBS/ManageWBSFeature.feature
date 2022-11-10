Feature: ManageWBSFeature
	Add,delete and reactivate tags in manage WBS slider

Scenario: Add tag in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator navigates to custom items and opens create item slider
    When the estimator add a new tag in manage wbs slider
    Then Tag should be added for the category in WBS selector combo
    And Tag should be added for the category in manage WBS slider
    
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

Scenario: Delete tag in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and opens create item slider
    And the estimator add a new tag in manage wbs slider
    When the estimator delete a tag in manage wbs slider
    Then Tag should be deleted from the WBS selector combo
    And Tag should be deleted from manage WBS panel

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
Scenario: Reactivate tag in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
    And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and opens create item slider
    And the estimator add a new tag in manage wbs slider
    And the estimator delete a tag in manage wbs slider
    When the estimator reactivate a tag in manage wbs slider
    Then Tag should be reactivated for the category in manage WBS slider
    And Tag should be reactivated for the category in WBS selector combo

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
