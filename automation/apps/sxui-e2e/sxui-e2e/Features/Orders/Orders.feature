Feature: Orders
Basic CRUD for orders

@Orders
Scenario: Create Order
Given the <user> has logged in
When the user creates an order
Then the order is created

Examples:
      | user           |
      | ProjectOwner   |
