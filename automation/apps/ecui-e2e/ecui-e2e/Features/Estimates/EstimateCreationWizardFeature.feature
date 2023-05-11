Feature: Estimate Creation Wizard

Background:
  Given the estimate creation wizard is shown

@Smoke
Scenario: Create new estimate
  Given the admin enters a "unique" estimate name
  When the user clicks the Create button in the estimate creation wizard
  Then an estimate is created
