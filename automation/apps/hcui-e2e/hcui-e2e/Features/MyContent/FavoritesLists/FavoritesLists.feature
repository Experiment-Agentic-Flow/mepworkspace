Feature: FavoritesLists
	Basic CRUD tests for Favorites

@Favorites
Scenario: Create Favorites List
	Given the user for <regionIndustry> has logged in
	When the user creates a favorites list
	Then the favorites list is created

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

Scenario: Delete Favorites List
	Given the user for <regionIndustry> has logged in
	When the user deletes a favorites list
	Then the favorites list is deleted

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
    
  Scenario: Delete all Favorites List
	Given the user for <regionIndustry> has logged in
	When the user deletes all favorites lists
	Then all the favorites lists are deleted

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

  Scenario: Search for a Favorites List
	Given the user for <regionIndustry> has logged in
	When the user searches for a Favorites List
	Then the favorites list is found

   Examples:
		| regionIndustry |
		| USElec         |

Scenario: Edit a Favorites List
	Given the user for <regionIndustry> has logged in
	When the user edits a Favorites List
	Then the favorites list is edited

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

Scenario: Add items to Favorites List
  Given the user for <regionIndustry> has logged in
  When the user adds items to a Favorites List
  Then the items are added to the Favorites List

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

Scenario: Delete items from  Favorites List
  Given the user for <regionIndustry> has logged in
  And the user adds items to a Favorites List
  When the user deletes items from a Favorites List
  Then the items are deleted from the Favorites List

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
