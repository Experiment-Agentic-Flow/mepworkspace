Feature: CustomItem

Tests for Custom Item


Scenario: Estimator creates and commits a count based custom items
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator creates and commits a count custom item
	Then the count based custom item is created and displayed in custom item grid
  And the count based custom item is displayed in audit trail grid

Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator creates and commits a length based custom items
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator creates and commits a length custom item
	Then the length based custom item is created and displayed in custom item grid
  And the length based custom item is displayed in audit trail grid

 Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator cancels create and commit custom item
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator selects to Create and Takeoff Custom Item slider
	When the estimator cancels the creation of custom item
	Then the custom item slider is closed 

 Examples:
		| regionIndustry |
		| USElec         |
