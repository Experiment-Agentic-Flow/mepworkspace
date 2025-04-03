@Ignore
#Since this is an in-flight feature, placing it under the ignore tag.

Feature: UserDefinedOrder

Validating the User defined order 

Scenario: Validating the User defined order in the Custom Library
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple folders and items in the Custom Library
  When the estimator choose to order the items in user defined order
  And the estimator take off a count item without drawing
  Then the item is displayed in the audit trail
  And the estimator still sees the user defined defined order in the Custom Library after going to Custom Library tab and also navigating away
  
  Examples:
  | regionIndustry | 
  | USElec         | 


