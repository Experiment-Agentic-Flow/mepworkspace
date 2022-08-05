@CostLibraries
Feature: WBS Creation Wizard

Background:
  Given WBS creation wizard is displayed

@Smoke
Scenario: Create new WBS with default values
	When the user clicks the Create button
	Then WBS is created
