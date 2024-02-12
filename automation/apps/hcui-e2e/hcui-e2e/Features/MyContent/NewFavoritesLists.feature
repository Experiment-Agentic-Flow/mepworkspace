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

Scenario: Edits a Favorites List
  Given the estimator for <regionIndustry> has logged in
  When the estimator edits a new Favorites List
  Then the new favorites list is updated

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

