Feature: ItemLibrary 
	Basic CRUD operations on ItemLibrary

Scenario: The estimator creates New Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a folder
	Then the folder is created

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

Scenario: Delete Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator deletes all folders
	Then all the folders are deleted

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

Scenario: Edit Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator edits a folder
	Then the folder is edited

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

Scenario: The estimator creates New Item List
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates an item list
	Then the item list is displayed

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

Scenario: Delete Item List
	Given the estimator for <regionIndustry> has logged in
	When the estimator deletes all item lists
	Then all the item lists are deleted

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

Scenario: Edit Item List
	Given the estimator for <regionIndustry> has logged in
	When the estimator edits an item list
	Then the item list is edited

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

Scenario: Create Subfolder
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a subfolder in a folder
	Then the subfolder is created inside the folder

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

Scenario: Create Item List in Folder
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates an item list in a folder
	Then the item list in the folder is created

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
