Feature: FavoritesStageTesting
	Expanded tests for Favorites

Scenario: Create Favorites List - Cancel
	Given the estimator for <regionIndustry> has logged in
	When the estimator cancels the creation of a favorites list
	Then the favorites list is not created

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


Scenario: Create Favorites List - Electrical
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates an Electrical favorites list
	Then an Electrical favorites list is created

   Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Create Favorites List - Mechanical
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a Mechanical favorites list
	Then a Mechanical favorites list is created

   Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |


Scenario: Create Favorites List - name not unique
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a favorites list with a duplicate name
	Then a red warning message is displayed just below the Name
  And the create button is disabled

   Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |


Scenario: Delete Favorites List - Cancel
	Given the estimator for <regionIndustry> has logged in
	When the estimator cancels delete of a favorites list
	Then the favorites list is not deleted

   Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |


Scenario: Edit Favorites List - name not unique
	Given the estimator for <regionIndustry> has logged in
	When the estimator edits a favorites list
	And enters a the Name is not unique
  Then a red warning message is displayed just below the Name
	And the save button is disabled

   Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Add items to Favorites List - Assemblies
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds Assembly items to a Favorites List
  Then the Assembly items are added to the Favorites List

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Add items to Favorites List - Item Library
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds Item Library items to a Favorites List
  Then the Item Library items are added to the Favorites List

  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
# 	| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |
