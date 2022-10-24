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
  And the more button on the system formula is clicked
  When the cost library admin selects the delete option from the formula more menu
  Then the system formula should be deleted

@Smoke
Scenario: The cost library administrator should be allowed to update the attribute values of a Formula
  Given edit system formula page is opened
  When the cost library admin updates the formula name with a "unique" value
  And adds a variable with the following details
    | Name   | Unit | Note      | Minimum | InitialValue | Maximum |
    | Length | cm   | Something | 8       | 9            | 10      |
  And selects "m" as the formula unit
  And uses recently added variable "Length" in the formula definition
  Then the changes made to the system formula must be saved

@Smoke
Scenario: Deleting the variable that is used by the formula definition should put that formula definition into an error state
  Given edit system formula page is opened
  * a variable is added
    | Name   | Unit | Note      | Minimum | InitialValue | Maximum |
    | Height | cm   | Something | 1       | 2            | 3       |
  * "m" is selected as the formula unit
  * the recently added "Height" variable is used in the formula definition
  When the cost library admin deletes the recently added variable
  Then that variable has to be dropped from the variables card
  And "Error at Line 1:The name 'Deleted_Height' does not exist." error should appear below the formula definition text input


