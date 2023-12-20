Feature: BOMDelete
An operation to create a Project, create a new BOM in that project, then delete the BOM


  @BOM
  Scenario: Delete a BOM
    Given the <user> has logged in
    When the user deletes a BOM from a project
    Then the BOM is deleted

  Examples:
    | user         |
    | ProjectOwner |
