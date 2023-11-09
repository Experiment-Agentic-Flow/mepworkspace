Feature: Favorites-ItemLibrary-CustomAssembly

Scenario: Create a Custom Count only assembly by adding a Count based Favorites item and a count only Assembly
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator adds the item to the favourites list from an item
  And the estimator choose to take off a count only Assembly and count based Favorites item
	Then the Custom Count only assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a Length based Favorites item and a count only Assembly
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator adds the item to the favourites list from an item
  And the estimator choose to take off a count only Assembly and length based Favorites item
	Then the Custom Count only assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom Length only assembly by adding a Length based Favorites item and a Custom Length only assembly
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator adds the item to the favourites list from an item
  And the estimator choose to take off a Custom Length only assembly and length based Favorites item
	Then the custom length only Assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a Count based Favorites item and a Custom LnC assembly
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator adds the item to the favourites list from an item
  And the estimator choose to take off a Custom LnC assembly and count based Favorites item
  Then the Audit Trail Grid contains the length and count Assembly

   Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a Count based Favorites item with a Custom LnC assembly
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator adds the item to the favourites list from an item
  And the estimator choose to take off a Custom LnC assembly with a count based Favorites item
  Then the Audit Trail Grid contains the custom length and count Assembly

   Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a length based Favorites item and a Custom LnC assembly
	Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator adds the item to the favourites list from an item
  And the estimator choose to take off a Custom LnC assembly with a length based Favorites item
	Then the Audit Trail Grid contains the custom length and count Assembly

   Examples:
  | regionIndustry |
  | USElec         |
