Feature: TemplateEstimate

Scenario: Create estimate based on template estimate with same estimate details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on template estimate with same estimate details
	Then the estimate is created with the same estimate details as existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on template estimate with different estimate details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on template estimate with different estimate details
	Then the estimate is created with different estimate details from existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on template estimate with same estimate details from projects page
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a template estimate by selecting Create New Project
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on template estimate with same estimate details
	Then the estimate is created with the same estimate details as existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on template estimate with different estimate details from projects page
	Given the estimator for <regionIndustry> has logged in
	And the estimator creates a template estimate by selecting Create New Project
  And the estimator navigates to estimates page
  When the estimator creates an estimate based on template estimate with different estimate details
	Then the estimate is created with different estimate details from existing

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on template estimate with direct labor details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator clicks on closeout direct labor and adds average crew rate
  When the estimator creates an estimate based on template estimate
	Then the estimate is created with the same direct labor details

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on template estimate with global factor details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator clicks on closeout breakdown factoring and edits global factor
  When the estimator creates an estimate based on template estimate
	Then the estimate is created with the same global factor details

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create estimate based on template estimate with indirect labor details
	Given the estimator for <regionIndustry> has logged in
	And the estimator created a project and template estimate
  And the estimator navigates to closeout indirect labor and adds indirect labor
  When the estimator creates an estimate based on template estimate
	Then the estimate is created with the same indirect labor details

	Examples:
		| regionIndustry |
		| USElec         |

    
Scenario: Create and copy estimate Rental Equipment closeout details based on existing estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds a new Rental Equipment in template estimate
  When the estimator creates an estimate based on existing estimate
	Then Closeout Rental Equipment details in newly created estimate equal to the original estimate

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create and copy estimate General Expenses closeout details based on existing estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds a new General Expenses in template estimate
  When the estimator creates an estimate based on existing estimate
	Then Closeout General Expenses details in newly created estimate equal to the original estimate

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Create and copy estimate Sub-Contractor closeout details based on existing estimate
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds a new Sub-Contractor in template estimate
  When the estimator creates an estimate based on existing estimate
	Then Closeout Sub-Contractor details in newly created estimate equal to the original estimate

	Examples:
		| regionIndustry |
		| USElec         |
