@CostLibraries
Feature: Cost Library Items

Background:
    Given the user has navigated to the cost library items page

@Smoke
Scenario: Add new cost library item
	When the user clicks the +Add button
    And types in the item code
    And hits the tab key
    Then the snackbar should appear with a success message on it

@Smoke
Scenario: User should have the ability to modify item attributes
    Given at least one cost library item exists
    And that item's row is in expanded state
    When the user types in the item description
    And selects a unit
    * selects a formula
    * ticks the taxable box
    * selects a cost type
    * enters the cost information
    * assigns a WBS
    * puts a memo in
    * adds a new item image
    * refreshes the page
    Then the modifications must be saved

@Smoke
Scenario: It should be possible for a user to duplicate an item row
    Given at least one cost library item exists
    When the user clicks the more button
    And selects duplicate option from the more menu
    * types in the item code
    * hits the tab key
    Then the item should be duplicated

@Smoke
Scenario: Delete a cost library item
    Given at least one cost library item exists
    When the user clicks the more button
    And selects delete option from the more menu
    Then the item should be deleted
    And a snackbar with an undo button should appear

@Smoke
Scenario: Deleted library item can be undone
    Given at least one cost library item exists
    When the user deletes a cost library item
    And hits the undo button on the snackbar
    Then the item should be restored

    
