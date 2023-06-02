Feature: BOMPricing

BOM Pricing Tests

@BOMPricing
Scenario: Pick Suppliers Test
Given the <user> has logged in
When BOM pricing is initiated
Then the Pick Suppliers page loads

Examples:
      | user           |
      | ProjectOwner   |
