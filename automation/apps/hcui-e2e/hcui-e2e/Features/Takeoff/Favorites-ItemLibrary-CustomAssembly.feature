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

  Scenario: Estimator creates a Count only assembly to Custom LnC assembly by adding a Length based Favorites-Item Library item into it
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator adds the item to the favourites list from a count based item
  And the estimator choose to take off a count only Assembly and length based Favorites item
	Then the Custom count only Assembly by adding a Count based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a Length only assembly to Custom Length only assembly by adding a Length based Favorites-Item Library item into it
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator adds the item to the favourites list from a count based item
  And the estimator choose to take off a Custom Length only assembly and length based Favorites item
	Then the custom length only Assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a Length only assembly to Custom LnC assembly by adding a Count based Favorites-Item Library item into it
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator adds the item to the favourites list from a count based item
  And the estimator choose to take off a Custom LnC assembly and count based Favorites item
	Then the Custom LnC assembly by adding a Count based Favorites item is displayed in the audit trail

   Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a LnC assembly to Custom LnC assembly by adding a Count based Favorites-Item Library item into it
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator adds the item to the favourites list from a count based item
  And the estimator choose to take off a Custom LnC assembly with a count based Favorites item
	Then the Custom LnC assembly with a count based Favorites item is displayed in the audit trail

   Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a LnC assembly to Custom LnC assembly by adding a length based Favorites-Item Library item into it
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator adds the item to the favourites list from a count based item
  And the estimator choose to take off a Custom LnC assembly with a length based Favorites item
	Then the audit trail is displayed with the Custom LnC assembly

   Examples:
  | regionIndustry |
  | USElec         |
