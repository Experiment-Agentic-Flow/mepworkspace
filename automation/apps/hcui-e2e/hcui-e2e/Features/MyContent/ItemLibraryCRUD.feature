Feature: ItemLibrary 
	Basic CRUD operations on ItemLibrary

Scenario: user creates New Folder
	Given the user for <regionIndustry> has logged in
	When the user creates a folder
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
	Given the user for <regionIndustry> has logged in
	When the user deletes all folders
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
	Given the user for <regionIndustry> has logged in
	When the user edits a folder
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

Scenario: user creates New Item List
	Given the user for <regionIndustry> has logged in
	When the user creates an item list
	Then the item list is created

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
	Given the user for <regionIndustry> has logged in
	When the user deletes all item lists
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
	Given the user for <regionIndustry> has logged in
	When the user edits an item list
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
