@ignore

# Ignoring this feature file because the related feature is still in development

Feature: ReplaceMultipleInstanceItemsWithFavoriteListItem

Search and Replace with Favorite list item

Scenario: Search and Replace multiple instances of Length based Trade Service items with a Count based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace with favorite list item
  Then the item should replace with the Count based Favorite Trade service item in the Audit Trail
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Search and Replace multiple instances of Length based Trade Service items with a Length based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace with favorite list item
  Then the item should replace with the length based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Search and Replace multiple instances of Length based Custom Items with a Count based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  And the estimator creates two length based custom items
  And the estimator retakeoff length based custom item as length based custom item
  When the estimator choose to replace with favorite list item
  Then the multiple instance length based Custom item should replace with the count based Favorite Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

 Scenario: Search and Replace multiple instances of Length based Custom Items with a Length based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  And the estimator creates two length based custom items
  And the estimator retakeoff length based custom item as length based custom item
  When the estimator choose to replace with favorite list item
  Then the multiple instance length based Custom item should replace with the length based Favorite Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Search and Replace multiple instances of Length based Item Library Items with a Count based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  And the estimator creates a new length based item in an item list
  And the estimator takeoff multiple length based item library items
  When the estimator choose to replace with favorite list item
  Then the item should replace with the Count based Favorite Trade service item in the Audit Trail

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |

Scenario: Search and Replace multiple instances of Length based Item Library Items with a Length based Favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  And the estimator creates a new length based item in an item list
  And the estimator takeoff multiple length based item library items
  When the estimator choose to replace with favorite list item
  Then the item should replace with the length based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

