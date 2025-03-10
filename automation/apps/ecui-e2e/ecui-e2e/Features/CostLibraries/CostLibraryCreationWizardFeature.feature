
Feature: Cost Library Creation Wizard

Scenario: Create new cost library
  Given the estimator for <regionIndustry> has logged in
  When  the user clicks the create button in the cost library creation wizard
  Then the cost library is created


   Examples:
  | regionIndustry |
  | ECUIPrimary    |
