Feature: ItemLibrary-CustomAssembly_TakeOff
   
Scenario:Convert a Count only assembly to Custom Count only assembly by adding a Count based Item Library item into it
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a count based Assembly
  And the estimator choose to add and commit a count based item into the Assembly
  Then the Custom Count only assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Convert a Count only assembly to Custom LnC assembly by adding a Length based Item Library item into it
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off a count based Assembly
  And the estimator choose to add and commit a length based item into the Assembly
  Then the Custom LnC assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

   Scenario: Convert a Length only assembly to Custom Length only assembly by adding a Length based Item Library item into it
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off a length based Assembly
  And the estimator choose to add and commit a length based item into the custom length only Assembly
  Then the custom length only Assembly is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Convert a Length only assembly to Custom LnC assembly by adding a Count based Item Library item into it
Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a length based Assembly
  And the estimator choose to add and commit a length based item into the Custom LnC assembly
  Then the Custom LnC assembly that includes a count based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Convert a LnC assembly to Custom LnC assembly by adding a Count based Item Library item into it
Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a LnC Assembly
  And the estimator choose to add and commit a count based item into the Custom LnC assembly
  Then the Audit Trail Grid contains the custom length and count Assembly

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Convert a LnC assembly to Custom LnC assembly by adding a length based Item Library item into it
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off a LnC Assembly
  And the estimator choose to add and commit a length based item into the Custom assembly
  Then the Audit Trail Grid contains the custom length and count Assembly

Examples:
  | regionIndustry |
  | USElec         |
