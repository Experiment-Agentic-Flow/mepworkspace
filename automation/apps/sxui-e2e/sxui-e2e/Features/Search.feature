Feature: Search

Search feature tests

@Search
Scenario: Add Items to Existing BOM
Given the <user> has logged in
When the user adds items to an existing BOM
Then the BOM is updated with selected items

Examples:
      | user           |
      | ProjectOwner   |

@Search
Scenario: Add Items to New BOM
Given the <user> has logged in
When the user adds items to a new BOM
Then the BOM is created using selected items

Examples:
      | user           |
      | ProjectOwner   |
