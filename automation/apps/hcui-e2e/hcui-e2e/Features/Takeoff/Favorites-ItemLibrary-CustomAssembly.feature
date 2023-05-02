Feature: Favorites-ItemLibrary-CustomAssembly

Scenario: Estimator creates a Count only assembly to Custom Count only assembly by adding a Count based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator adds the item to the favourites list from a count based item
  And the estimator choose to take off a count only Assembly and count based Favorites item
	Then the Custom count only Assembly by adding a Count based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

