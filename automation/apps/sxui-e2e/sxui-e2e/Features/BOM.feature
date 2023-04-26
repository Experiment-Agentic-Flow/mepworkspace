Feature: BOM

Basic CRUD for BOMs

@BOM
Scenario: Create BOM
Given the <user> has logged in
When the user creates a BOM
Then the BOM is created

Examples:
      | user           |
      | ProjectOwner   |
