Feature: BOM

Basic CRUD for BOMs

@BOM
Scenario: Create BOM
Given the <user> has logged in
When the user creates an Accubid Classic BOM
Then the BOM is created

Examples:
      | user           |
      | ProjectOwner   |
