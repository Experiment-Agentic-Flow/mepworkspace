Feature: TemplateEstimate

Scenario: Create estimate based on existing estimate with same estimate details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
    And the estimator navigates to estimates page
    When the estimator creates an estimate based on existing estimate with same estimate details
	Then the estimate is created with the same estimate details as existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on existing estimate with different estimate details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
    And the estimator navigates to estimates page
    When the estimator creates an estimate based on existing estimate with different estimate details
	Then the estimate is created with different estimate details from existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on existing estimate with same estimate details from projects page
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a template estimate by selecting Create New Project
    And the estimator navigates to estimates page
    When the estimator creates an estimate based on existing estimate with same estimate details
	Then the estimate is created with the same estimate details as existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on existing estimate with different estimate details from projects page
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a template estimate by selecting Create New Project
    And the estimator navigates to estimates page
    When the estimator creates an estimate based on existing estimate with different estimate details
	Then the estimate is created with different estimate details from existing

	Examples:
		| regionIndustry |
		| USElec         |
