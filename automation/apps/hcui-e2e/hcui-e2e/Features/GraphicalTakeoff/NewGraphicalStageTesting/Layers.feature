@ignore
Feature: Layers
	Layers Stage testing

@ignore
Scenario: Verify Layers dropdown
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has uploaded a drawing
  And the estimator has set a scale on the drawing
  When the estimator opens takeoff
  Then the canvas toolbar contains a layers dropdown
  And the dropdown contains a default option
  And the dropdwon contains a manage layers option
  And default is selected

  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Manage layer sidepanel
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has uploaded a drawing
  And the estimator has set a scale on the drawing
  And the estimator opens takeoff
  And the estimator opens the layers dropdown
  When the estimator selects manage layers
  Then the manage layers sidepanel opens
  And the sidepanel contains a close icon
  And the sidepanel contains a create layer icon
  And the sidepanel contains a delete layer icon
  And the sidepanel contains an edit layer icon
  And the sidepanel contains a name column
  And the sidepanel contains a default style column

  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Default layer 
	Given the estimator for <regionIndustry> has logged in
  When the estimator navigates to the manage layers sidepanel 
  Then there is a layer named Default
  And the layer has a blank default style
 
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Default layer cannot be edited/deleted
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	When the estimator selects the default layer
	Then the delete icon is disabled
	And the edit icon is disabled

   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Create layer 
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  When the estimator clicks the create layer icon
  Then the create layer dialogue is opened
  And the dialogue has a close icon
  And a name field
  And the name field placeholder text is 'Enter Name'
  And the name field label displays a red asterisk
  And a default style dropwdown
  And the default style dropdown placeholder text is 'Select Style'
  And a cancel button
  And a create button

  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore 
Scenario: Verify Create layer dialogue mandatory field
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the create layer dialogue
  When the estimator clicks the create button
  Then a red warning message is displayed under the name field with the text "Name is required"
  And the layer is not created
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Save - with blank default style
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the create layer dialogue
  And enters valid data in the name field
  When the estimator clicks the create button
  Then the layer is created
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Save - with populated default style
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the create layer dialogue
  And enters valid data in the name field
  And selects a default style
  When the estimator clicks the create button
  Then the layer is created
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify not Saved - duplicate name
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the create layer dialogue
  And enters a name that is not unique
  When the estimator clicks the create button
  Then a red warning message is displayed under the name field with the text "Please enter a unique layer name"
  And the layer is not created
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Cancel
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the create layer dialogue
  When the estimator clicks the cancel button
  Then the layer is not created
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Edit layer 
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	When the estimator selects a layer
  And the layer is not the default layer
	Then the edit icon is enabled
	
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Edit layer dialogue
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	And selects a layer
  And clicks the edit icon
	Then the edit layer dialogue is displayed
  And the dialogue has a close icon
  And a name field
  And the name for the selected layer is displayed
  And the name field label displays a red asterisk
  And a default style dropwdown
  And the default style for the selected layer is displayed
  And a cancel button
  And a save button

   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Edit layer dialogue mandatory field
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the edit layer dialogue
  And blanks the name fields
  When the estimator clicks the save button
  Then a red warning message is displayed under the name field with the text "Name is required"
  And the layer is not saved
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify edit layer - duplicate name
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the edit layer dialogue
  And enters a name that is not unique
  When the estimator clicks the save button
  Then a red warning message is displayed under the name field with the text "Please enter a unique layer name"
  And the layer is not saved
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify edit layer - valid data
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the edit layer dialogue
  And enters a valid name
  And selects a valid default style
  When the estimator clicks the save button
  Then the layer is saved
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify edit layer - cancel
	Given the estimator for <regionIndustry> has logged in
  And navigates to the manage layers sidepanel
  And opens the edit layer dialogue
  When the estimator clicks the cancel button
  Then the layer is not saved
  
  	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Delete layer icon enabled
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	When the estimator selects a layer
  And the layer is not the default layer
	Then the delete icon is enabled
	
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Delete layer dialogue
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	When the estimator clicks the delete icon
  Then the delete layer dialogue is displayed
  And the title is 'Permanently Delete Item?'
  And there is a Cancel button
  And there is a Yes,Delete button
	
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Delete layer 
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	And opens the delete layer dialogue
  When the estimator clicks the Yes,Delete button
  Then the layer is deleted
  And the layer is removed from the table
  And no row is selected in the table
	
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Cancel Delete layer 
	Given the estimator for <regionIndustry> has logged in
	And navigates to the manage layers sidepanel 
	And opens the delete layer dialogue
  When the estimator clicks the Cancel button
  Then the layer is not deleted
  
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify deleted layer not displayed in layers dropdown 
	Given the estimator for <regionIndustry> has logged in
	And deletes a layer
	When the estimator opens the layers dropdown
  Then the deleted layer is not displayed
  
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify deleted layer is still applied to existing annotation 
	Given the estimator for <regionIndustry> has logged in
  And applies a layer to an annotation
	When the estimator deletes the layer
  Then the layer is still applied to the annotation 
    
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Layer in annotation properties
	Given the estimator for <regionIndustry> has logged in
	When the estimator selects an annotation on the canvas
	Then the annotation properties is displayed
  And there is a layer section
  And there is a layer dropdown
  And the dropdown displays the layer associated with the annotation
  And the dropdown contains a default option
  And the dropdwon contains a manage layers option
	
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify Deleted Layer in annotation properties
	Given the estimator for <regionIndustry> has logged in
  When the estimator deletes a layer
	And selects an annotation on the canvas that has the deleted layer associated with it
	Then the annotation properties is displayed
  And the layer dropdown displays the deleted layer associated with the annotation
  
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify deleted layer is still associated with existing annotation
	Given the estimator for <regionIndustry> has logged in
	When the estimator deletes a layer associated with existing annotation
	When the estimator opens the layers dropdown
  Then the deleted layer will still be  associated with existing annotation
  
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify style associated with a layer is set on takeoff
	Given the estimator for <regionIndustry> has logged in
	And creates a layer with a style
  When the estimator selects the layer on takeoff
  Then the style dropdown is populated with the associated style
  
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |

@ignore
Scenario: Verify deleted Style associated with a layer is not shown on takeoff
	Given the estimator for <regionIndustry> has logged in
	And and selects a layer with an associated style on takeoff
  When the estimator deletes the style associated with the 
  Then the style dropdown is blanked
  
   	Examples:
		| regionIndustry |
	#	| CAElec         |
	#	| CAMech         |
	#	| CHElec         |
	#	| CHMech         |
	#	| UKElec         |
	#	| UKMech         |
		| USElec         |
	#	| USMech         |



