@ignore
Feature: FavoritesStageTesting
	Expanded tests for Favorites

@ignore
Scenario: Create Favorites List - Cancel
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a favorites list
	And the estimator cancels the creation of the favorites list
	Then the favorites list is not created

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

@ignore
Scenario: Create Favorites List - Electrical
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a favorites list
	And the estimator has selected Electrical
	Then an Electrical favorites list is created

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

@ignore
Scenario: Create Favorites List - Mechanical
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a favorites list
	And the estimator has selected Mechanical
	Then a Mechanical favorites list is created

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

@ignore
Scenario: Create Favorites List - name not unique
	Given the estimator for <regionIndustry> has logged in
	When the estimator creates a favorites list
	And the Name is not unique
	Then the favorites list is not created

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

@ignore
Scenario: Delete Favorites List - Cancel
	Given the estimator for <regionIndustry> has logged in
	When the estimator deletes a favorites list
	And the estimator cancels the deletion of the favorites list
	Then the favorites list is not deleted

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

 @ignore
Scenario: Edit Favorites List - name not unique
	Given the estimator for <regionIndustry> has logged in
	When the estimator edits a favorites list
	And the Name is not unique
	Then the favorites list is not edited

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

 @ignore
Scenario: Add items to Favorites List - Assemblies
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds Assembly items to a Favorites List
  Then the Assembly items are added to the Favorites List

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

@ignore
Scenario: Add items to Favorites List - Item Library
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds Item Library items to a Favorites List
  Then the Item Library items are added to the Favorites List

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
