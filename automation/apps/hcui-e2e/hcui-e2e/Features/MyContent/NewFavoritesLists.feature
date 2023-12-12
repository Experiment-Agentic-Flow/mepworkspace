#@ignore

# Ignoring this feature file because the related feature is still in development

Feature: NewFavoritesLists

Tests for FavouritesNewUX

Scenario: Create a Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a new favorites list
  Then the new favorites list is created

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Delete all Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator deletes all new favorites lists
  Then all the new favorites lists are deleted

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff
  Then the favorite Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff
  Then the new favorite length based Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Item Library item from Favorites in Full screen Takeoff
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Full screen Takeoff a Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Item Library item from Favorites in Full screen Takeoff
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a count based Trade Service
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff
  Then the new favorite count based Trade Service item is displayed in the audit trail
  
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a length based Trade Service
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff
  Then the new favorite length based Trade Service item is displayed in the audit trail after graphical takeoff

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Count based Item Library item from Favorites in Graphical Takeoff
  Then the Count based Item Library item  is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical TakeOff a Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  When the estimator takeoff a Length based Item Library item from Favorites in Graphical Takeoff
  Then the Length based Item Library item  is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Move a List
  Given the estimator for <regionIndustry> has logged in
  When the estimator choose to move the favorite lists
  Then the favorite list is moved

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Remove a Favorite Trade service Item
  Given the estimator for <regionIndustry> has logged in
  When the estimator choose to remove a favorite Trade service item
  Then the favorite item is removed

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Remove a Favorite Item Library Item
  Given the estimator for <regionIndustry> has logged in
  When the estimator choose to remove a favorite Item Library item
  Then the favorite item is removed

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Takeoff an assembly item by adding a favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Trade service item to favorite
  When the estimator choose to take off a Custom Length only assembly and length based Favorites item
  Then the Custom Length only assembly by adding a Length based Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Takeoff an assembly item by adding a favorite Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a length based Item Library item to favorite
  When the estimator choose to take off a Custom Length only assembly and length based Favorites item
  Then the custom length only Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Takeoff an assembly item by adding a favorite Trade service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Trade service item to favorite
  When the estimator choose to graphical take off a Length only assembly and a count based Favorites item
  Then the custom LnC assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Graphical Takeoff an assembly item by adding a favorite Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator add a count based Item Library item to favorite
  When the estimator choose to graphical take off a Length only assembly and a count based Favorites item
  Then the custom length and count assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
