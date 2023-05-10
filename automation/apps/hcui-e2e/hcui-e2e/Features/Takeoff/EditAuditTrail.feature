Feature: EditAuditTrail

Scenario: Estimator edits Count based Custom item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based custom item
  And the estimator edits the quantity of the count based custom item
  Then the count based custom item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator edits Length based Custom item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based custom item
  And the estimator edits the quantity of the length based custom item
  Then the length based custom item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |
