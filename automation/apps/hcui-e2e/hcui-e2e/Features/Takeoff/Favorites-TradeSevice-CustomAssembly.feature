Feature: Favorites-TradeSevice-CustomAssembly

@p1 @willow
Scenario: Estimator creates a Count only assembly to Custom Count only assembly by adding a Count based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds the item to the favourites list from a count based Trade service item
  When the estimator choose to take off a count only Assembly and count based Favorites item
	Then the Custom count only Assembly by adding a Count based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a Custom LnC assembly by adding a Length based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds the item to the favorites list from a length based Trade service item
  When the estimator choose to take off a count only Assembly and length based Favorites item
	Then the Custom LnC Assembly by adding a length based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a Custom Length only assembly by adding a Length based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds the item to the favorites list from a length based Trade service item
  When the estimator takeoff after adding a length based Favorites item to a Length only assembly
	Then the Custom Length only assembly by adding a Length based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a Custom LnC assembly by adding a Count based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds the item to the favourites list from a count based Trade service item
  When the estimator choose to take off a Custom LnC assembly and count based Favorites item
	Then the Custom LnC assembly by adding a Count based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a LnC assembly to Custom LnC assembly by adding a Count based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds the item to the favourites list from a count based Trade service item
  When the estimator choose to take off a Custom LnC assembly with a count based Favorites item
	Then the Custom LnC assembly with a count based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator creates a LnC assembly to Custom LnC assembly by adding a Length based Favorites item into it
	Given the estimator for <regionIndustry> has logged in
  And the estimator adds the item to the favorites list from a length based Trade service item
  When the estimator choose to take off a Custom LnC assembly with a length based Favorites item
	Then the Custom LnC assembly with a length based Favorites item is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |
