Feature: TemplateEstimate

Scenario: Template Estimate
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
    And the estimator navigates to estimates page
    When the estimator creates an estimate based on existing estimate
	Then the estimate is created with expected details

	Examples:
		| regionIndustry |
		| USElec         |

