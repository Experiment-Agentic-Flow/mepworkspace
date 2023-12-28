Feature: BOMUploads

Basic CRUD for BOMs

  @BOM
  Scenario: Create Accubid Anywhere BOM
    Given the <user> has logged in
    When the user creates an Accubid Anywhere BOM
    Then the new Accubid Anywhere BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Accubid Classic BOM
    Given the <user> has logged in
    When the user creates an Accubid Classic BOM
    Then the new Accubid Classic BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Accubid Classic BOM 500 Items
    Given the <user> has logged in
    When the user creates an Accubid Classic BOM 500 Items
    Then the new Five Hundred BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Autobid BOM
  Given the <user> has logged in
  When the user creates an Autobid BOM
  Then the new Autobid BOM is created

  Examples:
    | user           |
    | ProjectOwner   |

  @BOM
  Scenario: Create Contract Master BOM
    Given the <user> has logged in
    When the user creates an Contract Master BOM
    Then the new Contract Master BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Excel Estimate Template BOM
    Given the <user> has logged in
    When the user creates an Excel Estimate Template BOM
    Then the new Excel Estimate Template BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Excel Model Template BOM
    Given the <user> has logged in
    When the user creates an Excel Model Template BOM
    Then the new Excel Model Template BOM is created

  Examples:
    | user         |
    | ProjectOwner |

  @BOM
  Scenario: Create Sysque Fabrication BOM
    Given the <user> has logged in
    When the user creates an Sysque/Fabrication BOM
    Then the new Sysque/Fabrication BOM is created

  Examples:
    | user         |
    | ProjectOwner |
