User Story:

As an assembly designer, I should be able to add a "Pick List" type member to the Assembly Members list in the Edit Assembly panel, so that estimators can apply them to an estimate.




Overview:

An assembly is a group of related cost library items.  Each cost library item lives in an Assembly Member.  So an assembly is actually a related set of assembly members, and each member represents (contains) a cost library item.  The member also holds a formula calculation.  When an assembly is added to an estimate, all the members are added as well.  And when we talk about an assembly member in an estimate, the member has actually been transformed into an estimate item based on a cost library item that the member holds.
 
A Pick List member is an assembly member that does not result in a member being directly added to to an estimate, but rather the Pick List Member is a placeholder that results in the user having to make a choice at the moment the assembly is added.  So when the user adds an assembly with a Pick List Member to an estimate, they will be prompted to select an item.

A Pick List Member stores an ordered list of Cost Library Items that the user can later choose from.  A Pick List member also has a string field that contains a description of what the user is picking.  This is used later to prompt the user.  By default, the description will be filled in with the description from the Default item if present.  The description field is labeled "Pick List Prompt".

When the Pick/Choose Browser is later presented to the user, the list of items stored in the Pick List will be presented to the user.   The first list item will be the selected state.  The user can pick any item in the list, but thy cannot otherwise navigate around the cost library items browser.  If the user picks an item where the unit types don't match the unit type of the formula associated with that member, a warning message will appear at the bottom of the pick browser.  The user can also click the Skip button and that member will not be included in the assembly that gets added to the estimate.




AC:

When the Add Member button is clicked in the Edit Assembly panel, a Normal member item is added to the Members list.  This item does not have any association with a cost library item and the user is not immediately prompted to select the item. 
In the Member side panel the user can set or change the cost library item that member that is associated with.
A new droplist is added to the top of the Member side panel, labeled "Member Type".  By default it will be set to "Normal Item".
To convert this member into a Pick List member, the user can change the Member Type to "Pick List".
A Text Input labeled "Pick List Prompt" is available for the user enter a prompt.  This will be displayed in the Pick Browser.  It is not required that the user fill this in, but we expect a user always will to help the user of the assembly know what is being done.
An editable list of cost library items is available to the user.  This is a standard TWINE "table", with an Add button.  The Add button will bring up a Choose Cost Library Item browser.  Each row has a three dot menu on the right side so the user can also delete rows.  The rows also have a dotted drag handle on the left side so the user can reorder the rows.  There is no limit to the number of rows that user can add.  The user cannot add the same Cost Library item twice.  If they try to, the addition will be rejected.  A list row cannot be changed - the user can only add and delete rows.
The user can switch between "Normal Item" and "Pick List".  If the user switches from Normal to Pick List, then the cost library item that is associated with the Normal member item will become the first list element of the Pick List.  If the user switches from Pick List to Normal Item, then the first list element of the Pick List will become the Cost library Item associated with the Normal Item.  Internally, the cost library item associated with any Member Type is always stored as a array.  In the case of  Normal items the array can have only one cost library item stored in it.
The Pick List should be limited to 200 items. If the user adds 200 items, the Add button should be disabled. On hover of the disabled Add button, a tooltip should appear: "Pick List is limited to 200 items".
In the Members list, the Type column will display "Pick List" for any Pick List members

See attached screenshot