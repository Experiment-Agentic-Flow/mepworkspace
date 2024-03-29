@ignore

# Ignoring this feature file because the related feature is still in development

Feature: NewFavoritesLists

Tests for FavouritesNewUX

Scenario: Create a Favorites List
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator creates a new list
  Then the new list is created

Examples:
  | regionIndustry | MyContent            |
  | USElec         | Favorites Lists      |

Scenario: Delete all Favorites List
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator deletes all the lists
  Then all the lists are deleted

Examples:
  | regionIndustry | MyContent            |
  | USElec         | Favorites Lists      |


Scenario: Edits a Favorites List
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator edits a List
  Then the list is updated

Examples:
  | regionIndustry | MyContent            |
  | USElec         | Favorites Lists      |


  Scenario: Move a List
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator choose to move the lists
  Then the list is moved

Examples:
  | regionIndustry | MyContent            |
  | USElec         | Favorites Lists      |


Scenario: Remove a Favorite Trade service Item
  Given the estimator for <regionIndustry> has logged in
  When the estimator choose to remove a favorite Trade service item
  Then the favorite item is removed

Examples:
  | regionIndustry | MyContent            |
  | USElec         | Favorites Lists      |

Scenario: Remove a Favorite Item Library Item
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  And the estimator creates a new list
  And the estimator choose to create an item in the list
  When  the estimator choose to remove a favorite Item Library item
  Then the favorite item is removed

Examples:
  | regionIndustry | MyContent            |
  | USElec         | Item Library         |

