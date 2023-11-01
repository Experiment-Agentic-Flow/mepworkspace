Feature: Favourites_TakeOff
 
Scenario: Create a Favorite item and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator adds the item to the favourites list from Item Library
  And the estimator take off a favorite item
  Then the favorite item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a Favorite Trade Service and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator adds the item to the favourites list from Trade service
  And the estimator take off a favorite Trade Service item
  Then the favorite Trade Service item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
 
Scenario: Create a Favorite Assemblies and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator adds the item to the favourites list from Assemblies
  And the estimator take off a favorite Assembly item
  Then the favorite Assembly item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a length based item in the favorites and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator adds the item to the favourites list from Item Library
  And the estimator take off a favorite item
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

