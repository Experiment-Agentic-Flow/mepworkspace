Feature: BOMPricing

BOM Pricing Tests

@BOMPricing
Scenario: Pick Suppliers
Given the <user> has logged in
When BOM pricing is initiated
Then the Pick Suppliers page loads

Examples:
      | user           |
      | ProjectOwner   |

@BOMPricing
Scenario: Select Lowest Price
Given the <user> has logged in
When lowest price is selected
Then the Pricing Results page is valid

Examples:
      | user           |
      | ProjectOwner   |

@BOMPricing
Scenario: Apply Price Selections
Given the <user> has logged in
When price selections are applied
Then the BOM Detail page is valid

Examples:
      | user           |
      | ProjectOwner   |

@BOMPricing
Scenario: Pick Suppliers With Alternates
Given the <user> has logged in
When BOM pricing is initiated
And Alternates is selected
Then the Initial Pricing Results With Alternates page is valid

Examples:
      | user           |
      | ProjectOwner   |

@BOMPricing
Scenario: Pick Suppliers WithOut Alternates
Given the <user> has logged in
When BOM pricing is initiated
And Alternates is not selected
Then the Initial Pricing Results WithOut Alternates page is valid

Examples:
      | user           |
      | ProjectOwner   |
