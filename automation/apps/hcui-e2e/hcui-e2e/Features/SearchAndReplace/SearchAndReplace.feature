Feature: SearchAndReplace
	Search and replace an item in audit trail

@Ignore
Scenario: Replace an item 
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff few items and navigates to audit trail
  When the user selects an item and click on replace icon
  And the user search and selects an item to replace and click on Replace Item button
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
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user creates custom item with one instance and navigates to audit trail
  When the user selects a custom item with one instance and click on replace icon
  And the user search and selects an item to replace and click on Replace Item button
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
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user creates custom item with multiple instance and navigates to audit trail
  When the user selects a custom item with multiple instance and click on replace icon
  And the user search and selects an item to replace and click on Replace Item button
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
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff few items and navigates to audit trail
  When the user selects an item and click on replace icon
  And the user search and selects an existing item to replace and click on Replace Item button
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
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff assemblies and navigates to audit trail
  When the user selects an assembly
  Then Replace icon should be in disabled state
  Examples:
		| regionIndustry |
		| USElec         |

@Ignore
Scenario: Replace an item with multiple size
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff few items and navigates to audit trail
  When the user selects an item and click on replace icon
  And the user search and selects an item with multiple size to replace
  And the user selects a size and click on Replace Item button
  Then New item should replace the original item in audit trail
  And the price and labour is updated accordingly in the audit trail table
  Examples:
		| regionIndustry |
		| USMech         |
