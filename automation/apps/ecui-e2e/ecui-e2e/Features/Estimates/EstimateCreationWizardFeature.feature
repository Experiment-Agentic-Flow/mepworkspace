@Estimates
Feature: Estimate Creation Wizard

Background:
  Given estimate creation wizard is displayed

@Smoke
Scenario: Create new estimate with default values
  When the user clicks Create button
  Then estimate is created
