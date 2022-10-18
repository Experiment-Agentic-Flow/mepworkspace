Feature: EmptyTagsInCategories
	Empty tags in all categories

@Ignore
Scenario: 'Add Tag' option in WBS selector combo field
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the estimator navigates to custom items and clicks on 'Create Item' button
  Then 'Add Tag' option should be displayed in Work Breakdown section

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
Scenario: Click on 'Add Tag' option
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on Add Tag option
  Then Manage WBS slider should be displayed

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
Scenario: Category names in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on Add Tag option
  Then Should display all category names configured for the estimate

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
Scenario: Non editable rows for categories
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on Add Tag option
  Then Should display non editable row under each category name in the slider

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
