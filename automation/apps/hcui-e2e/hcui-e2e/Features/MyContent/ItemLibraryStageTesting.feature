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

Scenario: Folder persists after navigating away
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a folder
  And navigates to another page and back to My Content > Item Library
	Then the folder is displayed in the list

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

Scenario: Item List persists after navigating away
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item list
  And navigates to another page and back to My Content > Item Library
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

Scenario: Item persists after navigating away
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And navigates to another page and back to My Content > Item Library
  Then the item is displayed in the item list
  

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
