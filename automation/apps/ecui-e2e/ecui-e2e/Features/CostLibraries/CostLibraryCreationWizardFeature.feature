@CostLibraries
Feature: Cost Library Creation Wizard

Background:
  Given cost library creation wizard is displayed

@Smoke
Scenario: Create new cost library with default values
  When the user clicks the Create button in the cost library creation wizard
  Then cost library is created
