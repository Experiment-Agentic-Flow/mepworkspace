Feature: UserDefinedOrder

Validating the User defined order in Custom Library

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


  Scenario: Favourites Takeoff of a user defined item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple folders and items in the Custom Library
  When the estimator choose to order the items in user defined order
  And the estimator performs a take off after adding into favorites
  Then the item is displayed in the audit trail
  And the estimator still sees the user defined defined order in the Custom Library after going to Custom Library tab and also navigating away
  
  Examples:
  | regionIndustry | 
  | USElec         | 


