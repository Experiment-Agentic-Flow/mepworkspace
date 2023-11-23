Feature: BOMUploads

Basic CRUD for BOMs

  @BOM
  Scenario: Create Accubid Classic BOM
    Given the <user> has logged in
    When the user creates an Accubid Classic BOM
    Then the BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Accubid Classic BOM 500 Items
    Given the <user> has logged in
    When the user creates an Accubid Classic BOM 500 Items
    Then the BOM is created

  Examples:
    | user         |
    | ProjectOwner |

@BOM
Scenario: Create Autobid BOM
Given the <user> has logged in
When the user creates an Autobid BOM
Then the BOM is created

Examples:
      | user           |
      | ProjectOwner   |
