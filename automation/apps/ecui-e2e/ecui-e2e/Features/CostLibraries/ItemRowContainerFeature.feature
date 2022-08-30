@CostLibraries
Feature: Cost Library Items

Background:
    Given the cost library admin has created a cost library

@Smoke
Scenario: Add new cost library item
	Given the cost library admin clicked the +Add button
    * entered the code as "001" for new item
    When the admin hits the tab key
    Then "Item successfully added" notification should appear on the snackbar

@Smoke
Scenario: The cost library admin can modify the item's attributes
    Given the cost library admin has added a new item to the cost library
    And entered the item description as "Carpet"
    * selected a unit of "sqft"
    * a formula was selected from the formula combo box
    * checked the taxable box
    * a cost type was selected from the cost types combo box
    * the following cost information were entered in the costs tab of the item row
    | Productivity | Rate |
    | 5            | 4    |
    * "BNi" WBS was added to the cost library
    * the item has been assigned to the following WBS
    | WBS Hierarchy Name | No of Levels |
    | BNi                | 3            |
    * a memo was added
    * an item image "TestData/Images/apple.jpg" was uploaded
    When refreshes the page
    Then the item must be saved with the changes made

@Smoke
Scenario: It should be possible for the cost library admin to duplicate an item row
    Given The cost library administrator added an item with the following details
    | Item Description | Unit | Productivity | Rate | WBS Hierarchy Name | No of Levels | File Path                 |
    | Carpet           | sqft | 5            | 4    | BNi                | 3            | TestData/Images/apple.jpg |
    And clicked the item more button
    And selected the duplicate option from the item more menu
    * entered the code as "001" for new item
    When the admin hits the tab key
    Then the item should be duplicated

@Smoke
Scenario: Delete a cost library item
    Given the cost library admin has added a new item to the cost library
    And clicked the item more button
    When selected the delete option from the item more menu
    Then "Item successfully deleted" notification should appear on the snackbar
    And the item should be deleted

@Smoke
Scenario: Deleted library item can be undone
    Given The cost library administrator added an item with the following details
    | Item Description | Unit | Productivity | Rate | WBS Hierarchy Name | No of Levels | File Path                 |
    | Carpet           | sqft | 5            | 4    | BNi                | 3            | TestData/Images/apple.jpg |
    And clicked the item more button
    And selected the delete option from the item more menu
    When hits the undo button on the snackbar
    Then the item should be restored

    
