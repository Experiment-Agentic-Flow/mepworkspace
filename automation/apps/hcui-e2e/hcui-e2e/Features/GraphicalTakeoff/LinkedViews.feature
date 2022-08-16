@ignore
Feature: LinkedViews
	Linked Views tests

@ignore
Scenario: Placing the graphical node on the canvas
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has uploaded a drawing
  And the estimator has set a scale on the drawing
	When the estimator clicks on the Linked View icon
  And places the first node via a left click on the canvas
  Then the node icon is displayed
  And the "view" icon will continue to be shown as depressed
  And the estimator cannot immediately place the second node after placing the first node
  And the node icon will be locked down so it cannot be altered (cannot change its size, color, rotation...)
  And the graphical node is attached to the current view of the current drawing
  And the graphical node is considered to be a non-takeoff item
  And the graphical node is attached to the current layer
  And the estimator can navigate via pan/zoom and select a different drawing before second node is placed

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
Scenario: Cancelling the linked view process
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
  And the estimator has uploaded a drawing
  And the estimator has set a scale on the drawing
	And the estimator clicks on the Linked View icon
  And places the first node via a left click on the canvas
  When the estimator clicks on the Linked View icon again
  Then the linked view process is cancelled
  And the graphical node is removed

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
Scenario: Both nodes visible
	Given the estimator for <regionIndustry> has logged in
	And the estimator has placed the first node of a linked view on the canvas
  When the estimator places the wecond node on the canvas
  Then both nodes  are visible on the drawing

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
Scenario: Both nodes persist
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view
  When the estimator leaves the canvas
  And returns to the drawing
  Then both nodes remain visible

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
Scenario: Navigating via a linked view - same drawing
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view with both nodes on the same drawing
  When the estimator clicks on the link text that appears after hovering over a Linked View node that belongs to a pair of nodes that are on the same drawing
  Then the display shows the view on the canvas that was present when the partner node was placed
  And clicking on the link under this parnter node returns the estimator to the view on the canvas that was present for the other node
  And continuing to click on the links for the shown node takes you back and forth between the 2 views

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
Scenario: Navigating via a linked view - different drawings
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view with both nodes on different drawings
  When the estimator clicks on the link text that appears after hovering over a Linked View node that belongs to a pair of nodes that are on the same drawing
  Then the display shows the view on the canvas that was present when the partner node was placed
  And clicking on the link under this parnter node returns the estimator to the view on the canvas that was present for the other node
  And continuing to click on the links for the shown node takes you back and forth between the 2 views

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
Scenario: Moving to another layer - both on same drawing
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view with both nodes on the same drawing
  When the estimator selects a Linked View node graphic where both nodes are on the same drawing
  And moves it to another layer by selecting it and editing it in the annotation property side panel
  Then both nodes will be moved to the new layer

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
Scenario: Moving to another layer - each on different drawing
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view with both nodes on different drawings
  When the estimator selects a Linked View node graphic where each node is on a different drawing
  And moves it to another layer by selecting it and editing it in the annotation property side panel
  Then the selected node will be moved to the other layer
  And the assocated node on the other drawing will stay on its initial layer (it has not been moved to another layer)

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
Scenario: Drawing name change
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view
  When the estimator renames a drawing that has a Linked View node
  Then any nodes that point to that drawing use the new drawing name in their clickable link text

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
Scenario: Hovering over linked node
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view
  When the estimator navigates to the canvas
  And hovers over one of the Linked View nodes
  Then a clickable link appears
  And the link text is the name of the drawing that the partner node is placed on
  And the link text is the same color as the node icon graphic
  And the link text always appears directly below the graphic when the graphic is rolled over
  And the background color of text is the lightest gray we can use per Modis
  And the link under the text is not initially underlined when the text first appears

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
Scenario: Link text becomes underlined / pointer change
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view
  When the estimator hovers over the link text that appears after hovering over a Linked View node
  Then the link text is underlined
  And the pointer is changed to "hand" 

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
Scenario: Delete using Delete button
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view
  When the estimator highlights a node 
  And and the Delete button is pressed
  Then the linked pair of nodes are both deleted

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
Scenario: Delete using right click context menu
	Given the estimator for <regionIndustry> has logged in
	And the estimator has successfully completed a linked view
  When the estimator selects Delete in the right click context menu
  Then the linked pair of nodes are both deleted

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
