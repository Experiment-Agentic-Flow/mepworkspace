Feature: Quotes
  Basic CRUD for quotes

@Quotes
Scenario: Create Quote
Given the <user> has logged in
When the user creates a quote
Then the quote is created

Examples:
  | user         |
  | ProjectOwner |
