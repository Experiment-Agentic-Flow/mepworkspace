Feature: Favorites Lists

	Tests to create, cancel, edit the favorites list

Scenario: creates a Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a favorites list
  Then the favorites list is created

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator deletes all Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator deletes all favorites lists
  Then all the favorites lists are deleted

Examples:
  | regionIndustry |
  | USElec         |
 
Scenario: Estimator edits a Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator edits a Favorites List
  Then the favorites list is edited

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator add items to Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds items to a Favorites List
  Then the items are added to the Favorites List

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator delete items from Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds items to a Favorites List
  And the estimator deletes items from a Favorites List
  Then the items are deleted from the Favorites List

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator cancels the creation of  Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator cancels the creation of a favorites list
  Then the favorites list is not created

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator creates a Favorites List with a duplicate name
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a favorites list with a duplicate name
  Then a red warning message is displayed just below the Name
  And the create button is disabled

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator cancels the deletion of  Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator cancels delete of a favorites list
  Then the favorites list is not deleted

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator edits a Favorites List and rename that is not unique
  Given the estimator for <regionIndustry> has logged in
  When the estimator edits a favorites list but does not save
  And enters a the Name is not unique
  Then a red warning message is displayed just below the Name
  And the save button is disabled

Examples:
  | regionIndustry |
  | USElec         |
