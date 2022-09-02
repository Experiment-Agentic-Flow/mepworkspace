Feature: ManageWBSFeature
	Add,delete and reactivate tags in manage WBS slider

@Ignore
Scenario: Add tag in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and clicks on 'Create Item' button
  When the estimator click on WBS combo selector and clicks on 'Add or Remove Tags'
  And the estimator click on plus sign,enter tag name and pressed enter key
  Then Tag should be added for the category in manage WBS slider
  And Tag should be added for the category in WBS selector combo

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
Scenario: Delete tag in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and clicks on 'Create Item' button
  When the estimator click on WBS combo selector and clicks on 'Add or Remove Tags'
  And the estimator selects a tag and click on trash icon
  Then Tag should be deleted from the WBS selector combo
  And Tag should be deleted from manage WBS panel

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
Scenario: Reactivate tag in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator navigates to custom items and clicks on 'Create Item' button
  When the estimator click on WBS combo selector and clicks on 'Add or Remove Tags'
  And the estimator selects a tag and click on trash icon
  And the estimator click on plus sign,enter deleted tag name and pressed enter key
  Then Tag should be reactivated for the category in manage WBS slider
  And Tag should be reactivated for the category in WBS selector combo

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
