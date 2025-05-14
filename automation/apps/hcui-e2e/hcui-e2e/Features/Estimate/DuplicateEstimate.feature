Feature: DuplicateEstimate

Scenario: Duplicate Estimate Details
	Given the estimator for <regionIndustry> has logged in
	And the estimator click create estimate,enter valid data and click on create button
    And the estimator navigates to all estimates page
    When the estimator duplicates the estimate
    And the estimator navigates to all estimates page
    Then the details for the duplicated estimate are displayed in all estimates page
    And the details for the duplicated estimate are displayed in edit dialog

	Examples:
    | regionIndustry |
    | USElec         |