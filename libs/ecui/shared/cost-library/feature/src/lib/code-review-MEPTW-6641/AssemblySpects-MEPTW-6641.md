When adding a Lookup Member to an Assembly, the user should be presented with a spreadsheet table below the text input fields to build a lookup table of items to variables.




AC:

The Lookup Member spreadsheet should be shown at the bottom of the "Edit Item Member" sidebar if the user has selected "Lookup Table Item" as their member type. It should be below all the input fields (Member Type, Lookup Description, and Variables to Use for Lookup)
On the left side of the spreadsheet, a column numbering each row of the table. The header cell of this column should have sorting arrows to allow the user to sort the table in ascending or descending number order.
The first main column should then be "Item".
Subsequent columns after the "Item" column should be for each variable chosen by the user in the "Variables to use for Lookup" multiselect checkbox menu. For example, if the user has chosen "Concrete Strength" and "Concrete Pumping". There should be a "Concrete Strength" and "Concrete Pumping" column in the spreadsheet after "Item".
The selected spec variables drive an algorithm that determines each possible combination of the variables selected. Each row of the spreadsheet is filled with each possible combination of values for the selected spec variables. This allows the user to assign an item based on each possible combination of variable values.
The user should be able to select any cell in the Item column by clicking on it.
If the user double-clicks on an item cell, an item selection browser should open to allow the user to assign an item to that cell.
An item cell can also be left blank next to some combination of variable values. This means that when the corresponding Assembly is eventually added to an Estimate, an item cannot be added for that combination of variable values.
Above the spreadsheet is a toolbar of controls.
The first button in the toolbar is "Choose Item". If the user has selected an item cell and clicks "Choose Item", it will open the item browser. This is the same functionality as double-clicking on the cell.
The second and third buttons in the toolbar are "Undo" (undo icon only) and "Redo" (redo icon only). This allows the user to undo/redo actions in the spreadsheet. An undo stack needs to be maintained.
The user can undo or redo by pressing Ctrl-Z and Ctrl-Y on their keyboard.
The fourth button on the toolbar is "Fill Down" (down icon only). When the user is selected on an Item cell and clicks this button, the rest of the cells down the spreadsheet until the end are filled with that same item. The "end" of the spreadsheet is the end of each possible variable value combination.
The user can also Fill Down the Item column by pressing Ctrl-D
The fifth button on the toolbar is "Delete" (trash icon only). When the user is selected on an Item cell and clicks this button, the item is deleted from that cell and the cell becomes empty.
The user can also delete an item from an item cell by pressing the Backspace button on their keyboard when selected on that cell.
The sixth button on the toolbar is "Copy" (copy icon only). When selected on an item cell, clicking this button, adds that item to the clipboard so it can be pasted in other cells.
The user can also copy an item from an item cell by pressing Ctrl-C when selected on that cell.
The seventh button on the toolbar is "Paste" (paste icon only). When selected on an item cell, clicking this button fills/replaces that cell with the item that is on the clipboard.
The user can also paste an item by pressing Ctrl-V.




Grooming notes:

1. Behavior for service failure
2. Limits on how many cells/variables the user can choose.




The search button (seen in the screenshot) has been omitted from these requirements. 