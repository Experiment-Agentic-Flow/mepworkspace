Feature: UserDefinedOrderPro

Validating the User defined order in the Assembly Library

Scenario: Validating the Assembly Library workflow
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple Assemblies in the folder
  When the estimator choose to order the items in user defined order
  And the estimator takeoff an assembly library
  Then the assembly library is displayed in the audit trail after user defined order
  And the estimator still sees the user defined defined order in the Assembly Library after going to Assembly Library tab and also navigating away

Examples:
  | regionIndustry | 
  | USPro          |


  Scenario: Favourites Takeoff of a user defined Assembly Library
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple Assemblies in the folder
  When the estimator choose to order the items in user defined order
  And the estimator performs takeoff an asembly after adding into favorites
  Then the assembly library is displayed in the audit trail after user defined order
  And the estimator still sees the user defined defined order in the Assembly Library after going to Assembly Library tab and also navigating away
  
Examples:
  | regionIndustry | 
  | USPro          |

