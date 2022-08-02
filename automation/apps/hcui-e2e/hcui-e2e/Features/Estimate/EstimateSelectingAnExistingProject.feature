Feature: EstimateSelectingAnExistingProject


Scenario: Create Estimate
Given the user for <regionIndustry> has logged in
  And The user has created a project
When Estimator click create estimate,enter valid data, select existing project  and click on create button
	Then Estimate is created and takeoff options page is shown
  And Estimate details are displayed in estimates overview page grid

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

Scenario: Cancel Create Estimate
  Given the user for <regionIndustry> has logged in
    And The user has created a project
	When Estimator click create estimate,enter valid data, select existing project  and click on cancel button
	Then Estimate is not created and remains in Projects page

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
