Feature: Items in Order
Tests for the items in an order

@OrderItems
Scenario: Zero Quantity
	Given the <user> has logged in
	When the user creates an order
    And the item quantity is zeroed out
	Then the error message is displayed 

Examples:
      | user           |
      | ProjectOwner   |

@OrderItems
Scenario: Negative Quantity
	Given the <user> has logged in
	When the user creates an order
    And the item quantity is negative
	Then the error message is displayed 

Examples:
      | user           |
      | ProjectOwner   |

@OrderItems
Scenario: Delete Item
	Given the <user> has logged in
	When the user creates an order
    And the user deletes an item from the order
	Then the item is deleted from the order 

Examples:
      | user           |
      | ProjectOwner   |

@OrderItems
Scenario: Delete All Items
	Given the <user> has logged in
	When the user creates an order
    And the user deletes all items from the order
	Then the order is deleted

Examples:
      | user           |
      | ProjectOwner   |

@OrderItems
Scenario: Exceed Required Quantity
	Given the <user> has logged in
	When the user creates an order
    And the user changes the quantity to a larger quantity
	Then BOM greater quantities are accurate

Examples:
      | user           |
      | ProjectOwner   |

@OrderItems
Scenario: Lesser Order Quantity
	Given the <user> has logged in
	When the user creates an order
    And the user changes the quantity to a lesser quantity
	Then BOM lesser quantities are accurate

Examples:
      | user           |
      | ProjectOwner   |

