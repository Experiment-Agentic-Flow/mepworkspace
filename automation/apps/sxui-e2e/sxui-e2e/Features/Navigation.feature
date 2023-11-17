Feature: Navigation

Navigation check for left navigation panel

@Navigation
Scenario: Navigate to Projects
Given the <user> has logged in
When the user clicks the Projects link
Then the Projects Summary page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to My Quotes & Orders
Given the <user> has logged in
When the user clicks the My Quotes & Orders link
Then the My Quotes and Orders Summary page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to Search
Given the <user> has logged in
When the user clicks the Search link
Then the Search page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to Manage Contractors
Given the <user> has logged in
When the user clicks the Manage Contractors link
Then the Manage Contractors page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to Job Analysis
Given the <user> has logged in
When the user clicks the Job Analysis link
Then the Job Analysis page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to Quotes and Orders
Given the <user> has logged in
When the user clicks the Quotes and Orders link
Then the Quotes and Orders page is displayed

Examples:
      | user           |
      | ProjectOwner   |

 @Navigation
Scenario: Navigate to Price File Processing
Given the <user> has logged in
When the user clicks the Price File Processing link
Then the Price File Processing page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to My Suppliers
Given the <user> has logged in
When the user clicks the My Suppliers link
Then the My Suppliers page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to Settings
Given the <user> has logged in
When the user clicks the Settings link
Then the Settings page is displayed

Examples:
      | user           |
      | ProjectOwner   |

@Navigation
Scenario: Navigate to My BOMs
  Given the <user> has logged in
  When the user clicks the My BOMs link
  Then the My BOMs page is displayed

Examples:
  | user         |
  | ProjectOwner |

