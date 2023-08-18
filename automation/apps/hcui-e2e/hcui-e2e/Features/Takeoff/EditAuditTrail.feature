Feature: EditAuditTrail

Scenario: Estimator edits Count based Custom item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based custom item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the count based custom item
  And the estimator edits the WBS in audit trail grid
  Then the count based custom item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator edits Length based Custom item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based custom item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the length based custom item
  And the estimator edits the WBS in audit trail grid
  Then the length based custom item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator edits Count based Trade Service item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based trade service item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the count based trade service item
  And the estimator edits the WBS in audit trail grid
  Then the count based trade service item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

 Scenario: Estimator edits Length based Trade Service item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based trade service item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the length based custom item
  And the estimator edits the WBS in audit trail grid
  Then the length based trade service item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator edits Count based Assembly item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based Assembly item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the count based Assembly item
  And the estimator edits the WBS in audit trail grid
  Then the count based Assembly item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator edits Length based Assembly item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based Assembly item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the length based Assembly item
  And the estimator edits the WBS in audit trail grid
  Then the length based Assembly item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |

Scenario: Estimator edits Count and Length based Assembly item
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count and length based Assembly item
  And the estimator navigates to custom items and opens create item slider
  And the estimator creates a new tag, NEW_WBS, if it does not exists, in manage wbs slider
  And the estimator edits the quantity of the count and length based Assembly item
  And the estimator edits the WBS in audit trail grid
  Then the count and length based Assembly item after the edit is displayed in audit trail grid

    Examples:
		| regionIndustry |
		| USElec         |
