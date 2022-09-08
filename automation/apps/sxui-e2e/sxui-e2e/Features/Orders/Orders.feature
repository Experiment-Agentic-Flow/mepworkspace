Feature: Show Orders Card	

@ignore
Scenario: Check Order Card Visibility When New Project Created	
Given the <user> has logged in
When the user creates a project	
Then the order card is visible	
And the title of card matches "Orders"	
And correct icon is displayed
Examples:
      | user           |
      | ProjectOwner   |
      | ProjectOwner2  |

@ignore
Scenario: Check Order Card Visibility When Existing Project Selected	
Given the <user> has logged in
When the user selects a project	
Then the order card is visible	
And the title of card matches "Orders"	
And correct icon is displayed
Examples:
      | user           |
      | ProjectOwner   |
      | ProjectOwner2  |

@ignore	
Scenario: Resize Screen	
Given the <user> has logged in
When the user creates a project
And the user resizes the screen	
Then the order card and the BOM card are still visible
Examples:
      | user           |
      | ProjectOwner   |
      | ProjectOwner2  |

@ignore	
Scenario: Verify Card Translation	
Given the <user> has logged in
When the user creates a project	
And the user selects a new language	
Then the order card title matches the given language
Examples:
      | user           |
      | ProjectOwner   |
      | ProjectOwner2  |
