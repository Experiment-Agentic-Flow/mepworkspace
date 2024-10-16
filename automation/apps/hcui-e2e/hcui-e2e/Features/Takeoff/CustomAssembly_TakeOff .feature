@Ignore
# All the below tests are ignored until HON-28806 is fixed.

Feature: CustomAssembly Takeoff

Scenario: Estimator Creates a Custom Assembly by adding a Custom Count Based Item into it
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project, estimate and take off without drawing
  When the estimator creates and commits a count custom item
  And the estimator choose to Take off a count based Custom Assembly
  Then the Custom Assembly is displayed in the audit trail
  And the custom item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator Creates a Length and Count Assembly by adding a Custom Length Based Item into it
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project, estimate and take off without drawing
  When the estimator creates and commits a length custom item
  And the estimator choose to Take off a length and count based Custom Assembly
  Then the Length and Count Custom Assembly is displayed in the audit trail
  And the Custom Length Based Item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator Creates a Length based Assembly by adding a Custom Length Based Item into it
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project, estimate and take off without drawing
  When the estimator creates and commits a length custom item
  And the estimator choose to Take off a length based Custom Assembly
  Then the Length based Custom Assembly is displayed in the audit trail
  And the Custom Length Based Item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator Creates a Length and Count Assembly by adding a Custom Count Based Item into a Length based Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project, estimate and take off without drawing
  When the estimator creates and commits a count custom item
  And the estimator choose to Take off a length based Assembly
  Then the Length and Count based Custom Assembly is displayed in the audit trail
  And the custom item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator Creates a Length and Count Assembly by adding a Custom Count Based Item into a a LnC Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project, estimate and take off without drawing
  When the estimator creates and commits a count custom item
  And the estimator choose to Take off a LnC Assembly
  Then the LnC Assembly is displayed in the audit trail
  And the custom item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Estimator Creates a Custom LnC Assembly by adding a Custom Length based item into a LnC Assembly
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project, estimate and take off without drawing
  When the estimator creates and commits a length custom item
  And the estimator choose to Take off a LnC Assembly
  Then the LnC Assembly with Custom Length based item is displayed in the audit trail
  And the Custom Length Based Item is displayed in audit trail grid

Examples:
  | regionIndustry |
  | USElec         |










    	
