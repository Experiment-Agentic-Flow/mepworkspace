Feature: Search

Starting from the Search page, perform various tests that use the search feature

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
