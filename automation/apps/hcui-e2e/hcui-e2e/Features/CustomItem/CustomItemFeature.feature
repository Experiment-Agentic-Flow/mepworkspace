Feature: CustomItem
	Create and commit custom item tests

Scenario: Estimator creates and commits a count based custom items
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator creates and commits a count custom item
	Then the count based custom item is created and displayed in custom item grid
    And the count based custom item is displayed in audit trail grid
  	Examples:
		| regionIndustry |
#		| CAElec         |
#       | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Estimator creates and commits a length based custom items
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator creates and commits a length custom item
	Then the length based custom item is created and displayed in custom item grid
    And the length based custom item is displayed in audit trail grid
  	Examples:
		| regionIndustry |
#		| CAElec         |
#       | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Estimator cancels create and commit custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator has Create and Takeoff Custom Item slider open
	When the estimator cancels the creation of custom item
	Then the custom item slider is closed 

 	Examples:
		| regionIndustry |
#		| CAElec         |
#       | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |
