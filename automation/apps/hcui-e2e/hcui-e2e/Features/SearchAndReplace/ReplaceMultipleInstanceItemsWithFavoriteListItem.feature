@ignore

# Ignoring this feature file because the related feature is still in development

Feature: ReplaceMultipleInstanceItemsWithFavoriteListItem

Search and Replace with Favorite list item

Scenario: Replace Multiple Instance Length based Trade Service item with Count based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace multiple instance Trade service item with favorite list item
  Then the multiple instance length based Trade service item should replace with the Count based Favorite Trade service item in the Audit Trail
  

Examples:
  | regionIndustry |
  | USElec         |

  #Search and Replace all instances of Length based Trade Service items with Length based Favorite Trade service item

  Scenario: Search and Replace all instances of Length based Trade Service items with Length based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace multiple instance Trade service item with favorite list item
  Then the multiple instance length based Trade service item should replace with the length based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

  #Search and Replace all instances of Length based  Custom Items with Count based Favorite Trade service item

  Scenario: Search and Replace all instances of Length based Custom Items with Count based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  And the estimator creates two length based custom items
  And the estimator retakeoff length based custom item as length based custom item
  When the estimator choose to replace multiple instance Trade service item with favorite list item
  Then the multiple instance length based Custom item should replace with the count based Favorite Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

  #Search and Replace all instances of Length based  Custom Items with Length based Favorite Trade service item

Scenario: Search and Replace all instances of Length based Custom Items with Length based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  And the estimator creates two length based custom items
  And the estimator retakeoff length based custom item as length based custom item
  When the estimator choose to replace multiple instance Trade service item with favorite list item
  # needs to update it after a run
  Then the multiple instance length based Custom item should replace with the count based Favorite Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |
