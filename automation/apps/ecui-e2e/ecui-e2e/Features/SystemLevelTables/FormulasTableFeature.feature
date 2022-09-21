Feature: Formula Table Page Feature

Background:
  Given the cost library admin has navigated to the formula table page

@Smoke
Scenario: The edit system formula page should open upon clicking the add button
  When the cost library admin clicked the +Add button on the formula table page
  Then opens the edit system formula page

@Smoke
Scenario: Add new system formula
  When the cost library admin clicked the +Add button on the formula table page
  And the breadcrumb in the edit system formula page is clicked
  Then a new system formula is added

@Smoke
Scenario: Delete the system formula
  Given the cost library admin has added a new system formula
  And clicked the formula more button
  When selected the delete option from the formula more menu
  Then the system formula should be deleted

@Smoke
Scenario: The cost library administrator should be allowed to update the attribute values of a Formula via more edit
  Given The cost library admin navigated to the system formula page to update
  And the admin edit the formula with a "unique" name
  * The cost library administrator added an variable with the following details
    | Variable Name | Unit | Minimum | Initial | Maximum |
    | Length        | acre | 1       | 2       | 3       |
  * the following formula information were entered in the formula card
    | Unit | Variable Name |
    | acre | Length        |
  When refreshes the page
  Then the formula must be saved with the changes made

@Smoke
Scenario: Deleting the variable that is used by the formula definition should put that formula definition into an error state
  Given The cost library admin navigated to the system formula page to update
  And the admin edit the formula with a "unique" name
  * The cost library administrator added an variable with the following details
    | Variable Name | Unit | Minimum | Initial | Maximum |
    | Length        | acre | 1       | 2       | 3       |
  * the following formula information were entered in the formula card
    | Unit | Variable Name |
    | acre | Length        |
  * clicked the variable more button
  * selected the delete option from the variable more menu
  * clicking the delete button after typing delete into the type delete text input field should delete the variable
  Then "Error at Line 1:The name 'Deleted_Length' does not exist." this error should be mentioned in the formula definition


