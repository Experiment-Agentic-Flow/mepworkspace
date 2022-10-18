Feature: WBSComboSelectorFeature
	Select,update and remove tags 

@Ignore
Scenario: Select a tag from WBS combo selector
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and clicks on 'Create Item' button
  When the estimator click on WBS combo selector and select a tag from category
  Then Combo should be closed
  And Tag should be added and displayed as chip under category name
  And Tag should be displayed in WBS combo selector field

  Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@Ignore
Scenario: Update a tag from WBS combo selector
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator selected a tag and displayed in the field
  When the estimator click on WBS combo selector and update a tag from category
  Then Combo should be closed
  And Tag should be updated and displayed as chip under category name
  And Tag should be updated in WBS combo selector field

  Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@Ignore
Scenario: Remove a tag from WBS combo selector
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator selected a tag and displayed in the field
  When User click on remove icon on the tag
  Then Tag should be removed from display under category name
  And Tag should be removed in WBS combo selector field

  Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |
