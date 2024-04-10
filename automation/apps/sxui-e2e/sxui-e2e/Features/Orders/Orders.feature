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


Scenario: Delete Order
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


@Orders
Scenario: Send Order to ERP
Given the <user> has logged in
When the user sends an order to ERP
Then the order is submitted for ERP Sync

Examples:
      | user           |
      | ProjectOwner   |


@Orders
Scenario: Create Order with Sysque BOM
Given the <user> has logged in
When the user creates an order with sysque Bom
Then the order is created with sysque Bom

Examples:
      | user           |
      | ProjectOwner   |


@Orders
Scenario: Navigate to Quotes and Orders List page from Project Detail page
Given the <user> has logged in
When the user creates a Quote then an Order
And the user Navigates to Quotes and Orders List page from Project Detail page
Then the new Quote and Order are displayed

Examples:
      | user           |
      | ProjectOwner   |
