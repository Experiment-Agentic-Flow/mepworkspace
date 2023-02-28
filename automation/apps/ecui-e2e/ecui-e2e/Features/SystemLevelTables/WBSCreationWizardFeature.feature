Feature: WBS Creation Wizard

Background:
  Given WBS creation wizard is displayed

@Smoke
Scenario: Create new WBS
    Given the admin enters the name of the WBS as a "unique" name.
	When the user clicks the Create button in the WBS creation wizard
	Then WBS is created
