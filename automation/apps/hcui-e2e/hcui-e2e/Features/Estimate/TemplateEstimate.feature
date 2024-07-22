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

Scenario: Create estimate based on existing estimate with direct labor details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator clicks on Closeout link
  And the estimator adds average crew rate for direct labor
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on existing estimate
	Then the estimate is created with the same direct labor details

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on existing estimate with global factor details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator clicks on Closeout link
  And the estimator edits global factor for breakdown factoring
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on existing estimate
	Then the estimate is created with the same global factor details

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on existing estimate with indirect labor details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator navigates to indirect labor page
  And the estimator adds indirect labor
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on existing estimate
	Then the estimate is created with the same indirect labor details

	Examples:
		| regionIndustry |
		| USElec         |

