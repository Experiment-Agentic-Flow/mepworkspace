Feature: AllEstimates

All estimates landing page where can see all estimates from the current company

Scenario: All estimates displayed in All Estimates Landing page
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
  And the estimator navigates to projects page
  And the estimator has created an estimate in a project
  When the estimator navigates to all estimates page
	Then all estimates details are displayed in all estimates overview page grid
  And no estimates are displayed in all estimates grid

	Examples:
		| regionIndustry |
		| USElec         |

    Scenario: Create an estimate in All Estimates page
    Given the estimator for <regionIndustry> has logged in
    When the estimator click create estimate,enter valid data and click on create button
    And the estimator navigates to all estimates page
    Then estimate details with the project are displayed in all estimates page 

    Examples:
		| regionIndustry |
		| USElec         |
