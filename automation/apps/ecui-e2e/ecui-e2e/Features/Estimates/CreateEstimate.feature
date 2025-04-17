Feature: Create Estimate

Scenario: Create an estimate
   Given the estimator for <regionIndustry> has logged in
   When the admin enters an estimate name
   Then an estimate is created
 
      Examples:
       | regionIndustry |
       | ECUIPrimary    | 
