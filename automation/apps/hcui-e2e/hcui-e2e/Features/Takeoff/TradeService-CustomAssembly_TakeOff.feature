Feature: TradeService-CustomAssembly_TakeOff

Scenario: Estimator Creates a Count only assembly to Custom Count only assembly by adding a Count based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a Custom count only Assembly
  Then the Custom count only Assembly by adding a Count based Trade Service item is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator Creates a Count only assembly to Custom LnC assembly by adding a Length based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a Custom LnC assembly
  Then the Custom LnC assembly by adding a Length based Trade Service item is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator Creates a Length only assembly to Custom Length only assembly by adding a Length based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a Custom Length only assembly
  Then the Custom Length only assembly by adding a Length based Trade Service item is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator Creates a Length only assembly to Custom LnC assembly by adding a Count based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a Custom LnC assembly by adding a Count based Trade Service
  Then the Custom LnC assembly by adding a Count based Trade Service is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Estimator Creates a LnC assembly to Custom LnC assembly by adding a Count based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a Custom LnC assembly from a LnC assembly 
  Then the Custom LnC assembly from a LnC assembly is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |


  Scenario: Estimator Creates a LnC assembly to Custom LnC assembly by adding a Length based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a Custom LnC assembly by adding a length based Trade Service
  Then the Custom LnC assembly by adding a length based Trade Service is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |

