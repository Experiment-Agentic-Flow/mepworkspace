Feature: BOMModifications

Starting from the BOM page, perform various tests on a BOM:  operation to add items to a BOM, delete items from a BOM, deleting a BOM


  @BOM
  Scenario: Delete a BOM from a project
    Given the <user> has logged in
    When the user deletes a BOM from a project
    Then the BOM is deleted

  Examples:
    | user         |
    | ProjectOwner |


  @BOM
  Scenario: Delete a BOM by selecting all items
    Given the <user> has logged in
    When the user deletes a BOM by selecting all items
    Then the BOM is deleted

  Examples:
    | user         |
    | ProjectOwner |


  @BOM
  Scenario: Delete an item from a BOM
    Given the <user> has logged in
    When the user deletes an item from a BOM
    Then the item is deleted from the BOM

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Add Item to a BOM
   Given the <user> has logged in
   When the user adds an item to a BOM
   Then the item is added to the BOM

  Examples:
    | user         |
    | ProjectOwner |
