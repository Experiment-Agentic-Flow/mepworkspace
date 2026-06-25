User Story:

As an assembly designer, I should be able to add a "Lookup Item" type member to the Assembly Members list in the Edit Assembly panel, so that estimators can apply them to an estimate.




Overview:

An assembly is a group of related cost library items.  Each cost library item lives in an Assembly Member.  So an assembly is actually a related set of assembly members, and each member represents (contains) a cost library item.  The member also holds a formula calculation.  When an assembly is added to an estimate, all the members are added as well.  And when we talk about an assembly member in an estimate, the member has actually been transformed into an estimate item based on a cost library item that the member holds.
 
A Lookup Member is an assembly member that does not result in a member being directly added to to an estimate, but rather the Lookup Member is a placeholder that results in the user having to make a choice at the moment the assembly is added.  So when the user adds an assembly with Lookup Members to an assembly, they will be prompted to provide information to guide the lookup process.

A Lookup Member stores a table of Cost Library Items to Spec Variable Choices.




AC:

When the Add Member button is clicked in the Edit Assembly panel, a Normal member item is added to the Members list.  This item does not have any association with a cost library item and the user is not immediately prompted to select the item. 
A droplist at the top labeled "Member Type".  By default it will be set to "Normal Item".
To convert this member into a Lookup item, the user can change the Member Type to "Lookup Item".
Below the Member Type droplist is a description field labeled "Lookup Description" where a description can be entered by the user. 
Below the description is a multiselect checkbox droplist labeled "Variables to use for Lookup", which contains a list of all the Variables with Choices.
In the Members list, the Type column will display "Lookup Item" for any Lookup Items
The following will be detailed in a new ticket. (For now, create the placeholder of the structure, without implementing the functionality yet): Below the checkbox droplist will be a spreadsheet that maps each possible combination of variables to a potential cost library item.