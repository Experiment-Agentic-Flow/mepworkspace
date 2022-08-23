Feature: SearchAndReplace
	Search and replace an item in audit trail

@Ignore
Scenario: Replace an item 
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff few items and navigates to audit trail
  When the estimator selects an item and click on replace icon
  And the estimator search and selects an item to replace and click on Replace Item button
  Then New item should replace the original item in audit trail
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

@Ignore
Scenario: Replace a custom item with another custom item with exactly one instance
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator creates custom item with one instance and navigates to audit trail
  When the estimator selects a custom item with one instance and click on replace icon
  And the estimator search and selects an item to replace and click on Replace Item button
  Then New item should replace the original item in audit trail
  And The replaced item should also remove the custom item from the “Custom Items” tab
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

@Ignore
Scenario: Replace a custom item with another custom item with multiple instance
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator creates custom item with multiple instance and navigates to audit trail
  When the estimator selects a custom item with multiple instance and click on replace icon
  And the estimator search and selects an item to replace and click on Replace Item button
  Then New item should replace the original item in audit trail
  And The replaced item should not remove the custom item from the “Custom Items” tab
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

@Ignore
Scenario: Replace with existing item in audit trail
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff few items and navigates to audit trail
  When the estimator selects an item and click on replace icon
  And the estimator search and selects an existing item to replace and click on Replace Item button
  Then New item should replace the original item in audit trail
  And The Discount Multiplier, Price, Net Price, Labour, Price /  Labour Unit should be taken from the replaced item in the audit trail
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

@Ignore
Scenario: Inability to replace assemblies
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff assemblies and navigates to audit trail
  When the estimator selects an assembly
  Then Replace icon should be in disabled state
  Examples:
		| regionIndustry |
		| USElec         |

@Ignore
Scenario: Replace an item with multiple size
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate without drawing in a project
  And the estimator takeoff few items and navigates to audit trail
  When the estimator selects an item and click on replace icon
  And the estimator search and selects an item with multiple size to replace
  And the estimator selects a size and click on Replace Item button
  Then New item should replace the original item in audit trail
  And the price and labour is updated accordingly in the audit trail table
  Examples:
		| regionIndustry |
		| USMech         |
