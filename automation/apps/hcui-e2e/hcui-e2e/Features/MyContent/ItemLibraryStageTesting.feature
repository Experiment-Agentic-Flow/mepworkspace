Feature: ItemLibraryStageTesting 
	Expanded tests for ItemLibrary

Scenario: No Folders or Item Lists
	Given the estimator for <regionIndustry> has logged in
	When there are no existing folders or item lists
	Then a graphic is displayed stating that there are no folders or item lists

	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: User Cancels New Item List Creation
	Given the estimator for <regionIndustry> has logged in
	When the estimator cancels an attempt to create a new Item List
	Then the item is not displayed in the list

	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: User Cancels New Folder Creation
	Given the estimator for <regionIndustry> has logged in
	When the estimator cancels an attempt to create a new Folder
	Then the folder is not displayed in the list

	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

