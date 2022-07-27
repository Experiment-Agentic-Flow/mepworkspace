@Estimates
Feature: Estimate Creation Wizard

Background:
  Given estimate creation wizard is displayed

@Smoke
Scenario: Create new estimate with default values
  When user clicks the Create button in the estimate creation wizard
  Then estimate is created
