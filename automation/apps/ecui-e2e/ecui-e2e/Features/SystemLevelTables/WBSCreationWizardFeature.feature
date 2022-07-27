@SystemLevelTables
Feature: WBS Creation Wizard

Background:
  Given wbs creation wizard is displayed

@Smoke
Scenario: Create new WBS with default value
	When the user clicks the create button
	Then wbs is created
