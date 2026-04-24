Feature: SummaryNotifications
Verify the Empty Price and Empty Labor Notification in Summary

@p1 @beethoven
Scenario: Empty price notification is filtered out
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty price
	And the estimator navigates to Summary
  When the estimator apply the notification of empty price item
  Then the correct number of filtered items is displayed in Summary grid
  And the length based Custom item with empty price is displayed in Summary grid

  Examples:
		| regionIndustry |
		| USElec         |

Scenario: Empty price notification is cleared out by clicking Clear
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty price
	And the estimator navigates to Summary
  And the estimator apply the notification of empty price item
  When the estimator clears out the applied filter by clicking Clear
  Then the correct number of items is displayed in Summary grid

  Examples:
		| regionIndustry |
		| USElec         |

@p1 @beethoven
Scenario: Empty labor notification is filtered out
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty labor
	And the estimator navigates to Summary
  When the estimator apply the notification of empty labor item
  Then the correct number of filtered items is displayed in Summary grid
  And the length based Custom item with empty labor is displayed in Summary grid

  Examples:
		| regionIndustry |
		| USElec         |

Scenario: Empty labor notification is cleared out by clicking Clear
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty labor
	And the estimator navigates to Summary
  And the estimator apply the notification of empty labor item
  When the estimator clears out the applied filter by clicking Clear
  Then the correct number of items is displayed in Summary grid

  Examples:
		| regionIndustry |
		| USElec         |

Scenario: Empty price notification is verified
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty price
	And the estimator navigates to Summary
  When the estimator apply the notification of empty price item
  Then the correct text is displayed for price

  Examples:
    | regionIndustry |
    | USElec         |

Scenario: Empty labor notification is verified
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty labor
	And the estimator navigates to Summary
  When the estimator apply the notification of empty labor item
  Then the correct text is displayed for labor

  Examples:
    | regionIndustry |
    | USElec         |

@p1 @beethoven
Scenario: Empty price notification is cleared out by clicking Show All Rows
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty price
	And the estimator navigates to Summary
  And the estimator apply the notification of empty price item
  When the estimator clears out the applied filter for empty price by clicking Show All Rows
  Then the correct number of items is displayed in Summary grid

  Examples:
		| regionIndustry |
		| USElec         |

@p1 @beethoven
Scenario: Empty labor notification is cleared out by clicking Show All Rows
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
  And the estimator creates a custom item with empty labor
	And the estimator navigates to Summary
  And the estimator apply the notification of empty labor item
  When the estimator clears out the applied filter for empty labor by clicking Show All Rows
  Then the correct number of items is displayed in Summary grid

  Examples:
		| regionIndustry |
		| USElec         |
