Feature: WBS Editor Page

Background:
    Given cost libraries page is displayed

@Smoke
Scenario: The WBS editor page should reflect the information entered in the WBS creation wizard during the creation
	When the cost library admin creates a 2-level WBS
	Then the number of hierarchy levels applied during the creation of WBS should match the number shown on the WBS editor page
    And the settings panel should show the WBS levels names that were specified during the creation of WBS

@Smoke
Scenario: The cost library admin should be able to define a new work breakdown by just entering the code
    Given the cost library admin has navigated to an existing system WBS's editor page
    And clicked the Add Level button
    When the cost library admin enters a "unique" WBS item code
    And presses the tab key
    Then "WBS Item successfully added." notification should appear on the snackbar

@Smoke
Scenario: Creating a work breakdown with just a description should be possible
    Given the cost library admin has navigated to an existing system WBS's editor page
    And clicked the Add Level button
    When the cost library admin enters a "unique" WBS item description
    And presses the tab key
    Then "WBS Item successfully added." notification should appear on the snackbar

@Smoke
Scenario: Clicking the Add Level 1 button should add a new WBS item row
    Given the cost library admin has navigated to an existing system WBS's editor page
    When the admin clicks the Add Level button
    Then the new WBS item row should be added

@Smoke
Scenario: The cost library admin should be allowed to add child level work breakdowns
    Given a 2-level WBS has been created by the cost library admin
    And the first level of WBS hierarchy is defined
    When the cost library admin clicks the add child level button
    Then the new WBS item row should be added
