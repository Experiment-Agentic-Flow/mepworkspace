Feature: CustomAssembly_TakeOff 

Scenario: Estimator Creates a Custom Assembly by adding a Custom Count Based Item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
	When the estimator creates and commits a count custom item
  And the estimator choose to Take off a count based Custom Assembly
  Then the Custom Assembly is displayed in the audit trail
  And the custom item is displayed in audit trail grid

  	Examples:
		| regionIndustry |
		| USElec         |

