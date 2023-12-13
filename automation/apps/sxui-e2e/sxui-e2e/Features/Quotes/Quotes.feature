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

@Quotes
Scenario: Send Quote
  Given the <user> has logged in
  When the user sends a quote
  Then the quote is sent

Examples:
  | user         |
  | ProjectOwner |
