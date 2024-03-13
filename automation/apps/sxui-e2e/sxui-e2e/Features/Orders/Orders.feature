Feature: Orders
Basic CRUD for orders

@Orders
Scenario: Create Order
Given the <user> has logged in
When the user creates an order
And the user saves and reopens order
Then the order is created

Examples:
      | user           |
      | ProjectOwner   |

@Orders
Scenario: Submit Manual Order
Given the <user> has logged in
When the user submits an order
Then the order is submitted

Examples:
      | user           |
      | ProjectOwner   |

@Orders
Scenario: Submit Digital Order
Given the <user> has logged in
When the user submits a digital order
Then the digital order is submitted

Examples:
      | user           |
      | ProjectOwner   |


Scenario: Delete Order from mini-grid on Projects page
Given the <user> has logged in
When the user deletes an order
Then the order is deleted

Examples:
      | user           |
      | ProjectOwner   |


@Orders
Scenario: Edit Order
Given the <user> has logged in
When the user edits an order
Then the order is edited

Examples:
      | user           |
      | ProjectOwner   |
