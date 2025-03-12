
Feature: Login

Scenario: Login to application
  Given the estimator for <regionIndustry> has logged in
  Then the estimator is presented with the estimates page

   Examples:
  | regionIndustry |
  | ECUIPrimary    |
  
