Feature: Favorites-ItemLibrary-CustomAssembly

Scenario: Create a Custom Count only assembly by adding a Count based Favorites item and a count only Assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new count based item in an item list
  And the estimator adds the count based item to the favorites list
  When the estimator choose to take off a count only Assembly and count based Favorites item
	Then the Custom Count only assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a Length based Favorites item and a count only Assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new length based item in an item list
  And the estimator adds the length based item to the favorites list
  When the estimator choose to take off a count only Assembly and length based Favorites item
	Then the Custom Count only assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom Length only assembly by adding a Length based Favorites item and a Custom Length only assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new length based item in an item list
  And the estimator adds the length based item to the favorites list
  When the estimator takeoff after adding a length based Favorites item to a Length only assembly
	Then the custom length only Assembly is displayed in the audit trail

  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a Count based Favorites item and a Custom LnC assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new count based item in an item list
  And the estimator adds the count based item to the favorites list
  When the estimator choose to take off a Custom LnC assembly and count based Favorites item
  Then the Audit Trail Grid contains the length and count Assembly

   Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a Count based Favorites item with a Custom LnC assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new count based item in an item list
  And the estimator adds the count based item to the favorites list
  When the estimator choose to take off a Custom LnC assembly with a count based Favorites item
  Then the Audit Trail Grid contains the custom length and count Assembly

   Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Create a Custom LnC assembly by adding a length based Favorites item and a Custom LnC assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new length based item in an item list
  And the estimator adds the length based item to the favorites list
  When the estimator choose to take off a Custom LnC assembly with a length based Favorites item
	Then the Audit Trail Grid contains the custom length and count Assembly

   Examples:
  | regionIndustry |
  | USElec         |
