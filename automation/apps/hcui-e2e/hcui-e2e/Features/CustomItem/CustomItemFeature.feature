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

@p1 @quantum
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
		| USElec         |

@p1 @quantum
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
		| USElec         |

@p1 @quantum
Scenario: Estimator retakeoff custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
    And the estimator creates a custom item
	When the estimator selects a custom item and click on takeoff button enters quantity to retakeoff item
	Then the custom item is committed again in audit trail

  Examples:
		| regionIndustry |
		| USElec         |
