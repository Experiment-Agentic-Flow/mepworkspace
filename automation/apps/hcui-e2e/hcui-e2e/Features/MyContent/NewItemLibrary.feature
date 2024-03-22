#@ignore

# Ignoring this feature file because the related feature is still in development

Feature: NewItemLibrary

Tests for ItemLibraryNewUX

Scenario: Create a list
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator creates a new list
  Then the new list is created

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |

Scenario: Delete all items
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator deletes all the lists
  Then all the lists are deleted

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |

Scenario: Edits an item
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator edits a List
  Then the list is updated

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |

  Scenario: Move items
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator choose to move the lists
  Then the list is moved

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |


  Scenario: Create an item
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator creates a new list
  And the estimator choose to create an item in the list
  Then the item is created

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |


  
  Scenario: Delete an item
  Given the estimator for <regionIndustry> has logged in
  And selects the menu from <MyContent>
  When the estimator creates a new list
  And the estimator choose to delete an item in the list
  Then the item is created

Examples:
  | regionIndustry | MyContent          |
  | USElec         | Item Library       |
