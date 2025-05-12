Feature: UserDefinedOrder

Validating the User defined order in Custom Library and Favorites

  Scenario: Validating the User defined order in the Custom Library
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple folders and items in the Custom Library
  When the estimator re-orders the items in the grid to a user defined order
  Then the estimator should be able to see the user defined order while searching for Custom Library before takeoff
  
  Examples:
  | regionIndustry | 
  | USElec         | 


  Scenario: Validating the User defined order in the Favorites 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple folders and items in the Custom Library
  And the estimator adds the items to the favorites list
  When the estimator re-orders the items in the grid to a user defined order
  Then the estimator should be able to see the user defined order while searching for Favorites before takeoff
  
  Examples:
  | regionIndustry | 
  | USElec         | 
