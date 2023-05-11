Feature: Cost Library Creation Wizard

Background:
  Given cost library creation wizard is displayed

@Smoke
Scenario: Create new cost library
  Given the admin enters a "unique" cost library name
  When the user clicks the create button in the cost library creation wizard
  Then the cost library is created
