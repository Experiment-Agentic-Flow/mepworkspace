Feature: BOMUploads

Basic CRUD for BOMs

  @BOM
  Scenario: Create Accubid Anywhere BOM
    Given the <user> has logged in
    When the user creates an Accubid Anywhere BOM
    Then the Accubid Anywhere BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Accubid Classic BOM
    Given the <user> has logged in
    When the user creates an Accubid Classic BOM
    Then the Accubid Classic BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Accubid Classic BOM 500 Items
    Given the <user> has logged in
    When the user creates an Accubid Classic BOM 500 Items BOM
    Then the Accubid Classic BOM 500 Items BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Autobid BOM
  Given the <user> has logged in
  When the user creates an Autobid BOM
  Then the Autobid BOM is created

  Examples:
    | user           |
    | ProjectOwner   |

  @BOM
  Scenario: Create Contract Master BOM
    Given the <user> has logged in
    When the user creates an Contract Master BOM
    Then the Contract Master BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Excel Estimate Template BOM
    Given the <user> has logged in
    When the user creates an Excel Estimate Template BOM
    Then the Excel Estimate Template BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Excel Model Template BOM
    Given the <user> has logged in
    When the user creates an Excel Model Template BOM
    Then the Excel Model Template BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Sysque Fabrication BOM
    Given the <user> has logged in
    When the user creates an Sysque/Fabrication BOM
    Then the Sysque/Fabrication BOM is created

  Examples:
    | user         |
    | ProjectOwner |


  @BOM
  Scenario: Create new BOM from BOM List Page
    Given the <user> has logged in
    When the user creates a BOM from the BOM List page
    Then the BOM is created

  Examples:
    | user         |
    | ProjectOwner |
