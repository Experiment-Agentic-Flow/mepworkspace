Feature: ItemLibraryStageTesting 
	Expanded tests for ItemLibrary

Scenario: The estimator creates New Folder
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

