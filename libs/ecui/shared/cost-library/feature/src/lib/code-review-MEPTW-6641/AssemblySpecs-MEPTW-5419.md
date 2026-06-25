User Story:

As an assembly designer, I should be able to add a "Pick Item" type member to the Assembly Members list in the Edit Assembly panel, so that estimators can apply them to an estimate.




Overview:

An Assembly is a group of related Cost Library Items.  Each Cost Library Item lives in an Assembly Member.  So an Assembly is actually a related set of Assembly Members, and each Member represents (contains) a Cost Library Item.  The Member also holds a formula calculation.  When an Assembly is added to an estimate, all the Members are added as well.  And when we talk about an Assembly Member in an estimate, the member has actually been transformed into an Estimate item based on a Cost Library Item that the Member represents.
 
A Pick Item Member is an Assembly Member that does not result in a Member being directly added to to an estimate, but rather the Pick Item Member is a placeholder that results in the user having to make a choice (a "pick") at the moment the Assembly is added to the Estimate.  So when the user adds an Assembly with a Pick Item Member to an Estimate, they will be prompted to select a Cost Library Item to "resolve" that Pick Item Member.  If there are multiple Pick Item Members in the Assembly, the user will be prompted for each one.

A Pick Item Member can have a default value (a reference to a cost library item) but it is not required.  A Pick Item Member also has a string field that contains a description of what the user is picking.  This is used later to prompt the user.  By default, the description will be filled in with the description from the Default Cost Library Item if present.  The description field is labeled "Pick Item Prompt".

If there is a default Cost Library Item, then when the Pick/Choose Browser is later presented to the user, that default Cost Library Item will automatically "browsed to" and be in the selected state.  The user can navigate around the Cost Library Items browser and select any other Cost Library Item and click the Pick Item button to confirm that selection.  If the user picks a Cost Library Item where the unit types don't match the unit type of the formula associated with that Member, a warning message will appear at the bottom of the pick browser.  The user can also click the Skip button and that member will not be included in the assembly that gets added to the estimate.




AC:

When the Add Member button is clicked in the Edit Assembly panel, a Normal member item is added to the Members list.  This item does not have any association with a Cost Library Item (yet) and the user is not immediately prompted to select a Cost Library Item.  
In the Member side panel the user can set or change the cost library item that member that is associated with.
A new droplist is added to the top of the Member side panel, labeled "Member Type".  By default it will be set to "Normal Item".
To convert this Member into a Pick Item Member, the user can change the Member Type to "Pick Item".
Above the "Default Item for Pick" field is a "Pick Item Prompt" field. This is a description field for the assembly designer to guide the estimator on how to use this Pick Item, i.e. "Pick Excavating for trench or continuous footing".
The button for choosing the associated Cost Library item will still be available but will be labeled "Choose Default Item for Pick..." since it for assigning the default Cost Library item.
A Clear button will be to the right of the Choose button, so the user can make the pick item have no default.
The user can switch between Normal item Member and Pick Item Member and the only thing that will change is the labels of the buttons etc.
In the Members list, the Type column will display "Pick Item" for any Pick Item Members

See attached screenshot