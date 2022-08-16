Feature: CategoriesWithTags
	Tags added for the categories

@Ignore
Scenario: 'Select a tag' combo in WBS section
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  Then 'Select a tag' combo should be displayed in Work Breakdown section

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
Scenario: Click on 'Select a tag' combo in WBS section
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on 'Select a tag' combo selector
  Then Categories with added tags should be displayed in WBS combo field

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
Scenario: 'Add or Remove Tags' option 
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on 'Select a tag' combo selector
  Then 'Add or Remove Tags' option should be displayed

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
Scenario: Click on 'Add or Remove Tags' option 
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on 'Select a tag' combo selector and clicks on 'Add or Remove Tags'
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
  And the estimator clicks on 'Select a tag' combo selector and clicks on 'Add or Remove Tags'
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
Scenario: Tags in manage WBS slider
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator navigates to custom items and clicks on 'Create Item' button
  And the estimator clicks on 'Select a tag' combo selector and clicks on 'Add or Remove Tags'
  Then Tags should be displayed under each categories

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
