Feature: UserDefinedOrderPro

Validating the User defined order in the Assembly Library

Scenario: Validating the User defined order in the Assembly Library 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple Assemblies in the Assembly Library
  When the estimator re-orders the assemblies in the grid to a user defined order
  Then the estimator should be able to see the user defined order while searching for Assembly Library before takeoff

Examples:
  | regionIndustry | 
  | USPro          |




