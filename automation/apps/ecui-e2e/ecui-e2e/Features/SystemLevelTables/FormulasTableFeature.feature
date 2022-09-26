Feature: Formulas Table Feature

Background:
  Given the cost library admin is on the formulas table page

@Smoke
Scenario: The edit system formula page should open upon clicking the add button
  When the cost library admin clicks the Add button on the formulas table page
  Then the edit system formula page should be opened

@Smoke
Scenario: Add new system formula
  When the cost library admin clicks the Add button on the formulas table page
  And returns to the formulas table page
  Then the formulas table should contain the new system formula

@Smoke
Scenario: Delete the system formula
  Given a new system formula is added to the formulas table
  And the more button for the system formula is clicked
  When the cost library admin selects the delete option from the formula more menu
  Then the system formula should be deleted

@Smoke
Scenario: The cost library administrator should be allowed to update the attribute values of a Formula
  Given edit system formula page is opened
  And formula name is updated with a "unique" value
  * added a variable with the following details
    | Variable Name | Unit | Minimum | Initial | Maximum |
    | Length        | cm | 1       | 2       | 3       |
  * the following formula information were entered in the formula card
    | Unit | Variable Name |
    | m    | Length        |
  When the cost library admin refreshes the page
  Then the formula must be saved with the changes made

@Smoke
Scenario: Deleting the variable that is used by the formula definition should put that formula definition into an error state
  Given edit system formula page is opened
  And formula name is updated with a "unique" value
  * added a variable with the following details
    | Variable Name | Unit | Minimum | Initial | Maximum |
    | Height        | cm | 1       | 2       | 3       |
  * the following formula information were entered in the formula card
    | Unit | Variable Name |
    | m    | Height        |
  When the cost library admin deletes the variable
  Then that variable has to be dropped from the variables card
  And "Error at Line 1:The name 'Deleted_Length' does not exist." error should appear below the formula definition text input


