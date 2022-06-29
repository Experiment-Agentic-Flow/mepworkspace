@ignore
Feature: GraphicalTakeoff
	Pinned Views tests

@ignore
Scenario: a unique name is entered and the Save button is pressed
	Given the user for <regionIndustry> has logged in
  And User Uploads a Drawing and sets scale
  And Navigates to Canvas
  And opens the Views slider
	When the user enters a unique name is entered and the Save button is pressed
  Then the current view of the canvas is saved
  And it is attached to the text that is entered into the Name field
  And the name of the saved view appears at the bottom of the list of saved views just below the filter field (newest at the bottom of the list)
  And the saved view is attached to the job/estimate
  And the maximum name length is 100 characters
  And multiple views can be saved and attached to a single drawing
  And views can be saved and attached to every drawing in the drawing list

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: scroll bar displayed when view list panel full
	Given the user for <regionIndustry> has logged in
  When the view list panel space is full of view names
  Then a scroll bar appears on the view list 
  And the user can scroll up/scroll down

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: new view added when view list panel full
	Given the user for <regionIndustry> has logged in
  When the user adds a new view name
  And the view list panel is full
  Then the name is added to the bottom of the list
   And the list is automatically scrolled to the bottom so the new name is visible 

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: long view name added
	Given the user for <regionIndustry> has logged in
  When the user adds a new long view name
  Then the long view name only take up one line in the view list
  And  ... is visible at the end of the view name in the view list

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: long view name added
	Given the user for <regionIndustry> has logged in
  When the user hovers over a long view name in the view list
  Then the long view name can be seen fully

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Empty field name shows placeholder text
	Given the user for <regionIndustry> has logged in
  When the Save Current Views field is empty
  Then placeholder text is displayed that reads "Enter name"

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Empty field name shows placeholder text
	Given the user for <regionIndustry> has logged in
  When the Save Current Views field is empty
  Then placeholder text is displayed that reads "Enter name"

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Duplicate name entered
	Given the user for <regionIndustry> has logged in
  When a duplicate name is entered into the Save Current Views field 
  And the "Save" button is pressed
  Then a red warning message is shown just below the Name field per screenshot with the text "Please enter a unique name"

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Unique name entered
	Given the user for <regionIndustry> has logged in
  When a unique name is entered into the Save Current Views field 
  And the "Save" button is pressed
  Then no warning message is shown

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Uniqueness is case sensitive
	Given the user for <regionIndustry> has logged in
  When a name is entered
  And it is the same as an existing View Name 
  And one or more of the characters is in a different case to the existing name
  And the "Save" button is pressed
  Then no warning message is shown

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: pinned view on same drawing selected
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When a takeoff is currently in process
  And the user opens the Views slider
  And the user selects a pinned view from the list
  And the selected pinned view is on the same drawing
  Then the takeoff remains active

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: pinned view on another drawing selected
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When a takeoff is currently in process
  And the user opens the Views slider
  And the user selects a pinned view from the list
  And the selected pinned view is on another drawing
  Then the view is shown and the takeoff is terminated

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Delete icon displayed
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user hovers over the row of a view name 
  Then the delete icon appears per the mockup
  And the delete icon is always active when visible

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Long view name truncated
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the View name is long 
  And the Delete icon is visible in the View panel
  Then the view name is truncated

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Delete tooltip
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user hovers over the delete icon
  Then a rollover/tooltip is displayed with the text "Delete"

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Delete icon pressed
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user presses the Delete icon
  Then the view name is deleted from the list
  And all view names below the deleted view name all move up one spot on the list 
  And the order of the view list is not changed

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: Delete from filtered list
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the list is filtered
  And the user presses the Delete icon
  Then the view name is deleted from the list

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: user enters matching text in filter
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user enters text in the filter field
  And the filter text matches a part or all of a name of a view in the list 
  Then that name will be shown to the user

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: user enters no matching text in filter
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user enters text in the filter field
  And the filter text does not matche any part of a name of a view in the list 
  Then that name will not be shown to the user

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: user uses filter field
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user user the filter field
  Then Filter results do not impact the order that view names are shown to the user
  And View names in the filtered list can still be selected

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: a View name is selected from the list
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user selects a View name from the list by clicking on its name
  Then it is highlighted in the list via a slightly darker background color
  And the view shown on the canvas is changed to show the view that was attached to the selected View name

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@ignore
Scenario: a View name is selected from the list for a different drawing
	Given the user for <regionIndustry> has logged in
  And the user has added several Pinned Views
  When the user selects a View name from the list by clicking on its name
  And the selected view is attached to another drawing
  Then the correct drawing is opened in the canvas 
  And the correct view is shown on the correct drawing on the canvas

	Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |
