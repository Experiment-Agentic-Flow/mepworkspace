Feature: Estimate Creation Wizard

Scenario: Create an estimate
   Given the estimator for <regionIndustry> has logged in
   When the admin enters a <estimateName>
   Then an estimate is created
 
      Examples:
       | regionIndustry | estimateName |
       | ECUIPrimary    | Test Estimate |
