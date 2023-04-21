Feature: TradeService-CustomAssembly_TakeOff

Scenario: Estimator Creates a Count only assembly to Custom Count only assembly by adding a Count based Trade Service item into it
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created a project, estimate and take off without drawing
  When the  estimator choose to Take off a count based trade service item
  Then the Custom count only Assembly by adding a Count based Trade Service item is displayed in the audit trail
  
  Examples:
  | regionIndustry |
  | USElec         |


