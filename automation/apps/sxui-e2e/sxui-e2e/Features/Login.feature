Feature: Login
Supplier Exchange Login 

@Login
Scenario Outline: Login to application
    Given the <user> has logged in
    Then the user is presented with the projects list page

  Examples:
      | user           |
      | ProjectOwner   |
      | ProjectOwner2  |
