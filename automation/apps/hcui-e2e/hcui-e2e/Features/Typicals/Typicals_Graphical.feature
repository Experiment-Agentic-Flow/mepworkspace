Feature: Typicals_Graphical

Tests to verify typicals functionality in graphical estimate

@p1 @quantum
Scenario: Create Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  When the estimator creates typical with length items and bends
  Then created typicals should be displayed in audit trail grid

Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Add item to existing typical
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  And the estimator creates custom items and typical in graphical takeoff
  When the estimator add items with bends to existing typical
  Then typical details should be updated in audit trail grid after adding items to existing typical

Examples:
  | regionIndustry | 
  | USPro          |

  Scenario:Delete Graphical Multiple Typicals- All types of items
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with multiple items in multiple page drawings
  When the estimator creates typical with multiple items and bends
	And The estimator selects and delete multiple items in the audit trail
	Then all selected items should be deleted from audit trail

  Examples:
  | regionIndustry | 
  | USPro          |

  Scenario:Delete Graphical Multiple Typicals- Only length bends items 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  When the estimator creates typical with length items and bends
	And The estimator selects and delete multiple items in the audit trail
	Then all selected items should be deleted from audit trail

  Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Edit Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  And the estimator creates typical with length items and bends
  When the estimator edits typical with length items and bends
  Then edited typical details should be displayed in audit trail grid

Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Verify typicals after changing the drawing scale in split window
   Given the estimator for <regionIndustry> has logged in
   And the estimator creates a project, estimate and uploads a drawing
   And the estimator takeoff and commit a length based item with bends in Primary Drawing Window
   And the estimator creates a typical with length item and bends and navigates to Primary Drawing Window
   When the estimator changes the drawing scale in the Primary Drawing Window
   Then the typical values should be updated in the audit trail

Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Adding items without bends to existing typical in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a count based item in Primary Drawing Window
  And the estimator creates custom items and typical in graphical takeoff in split window
  When the estimator add items without bends to existing typical
  Then typical details should be updated in audit trail grid after adding items to existing typical in split window

  Examples:
  | regionIndustry | 
  | USPro          |

@p1 @quantum
  Scenario: Editing a typical in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a length based item with bends in Primary Drawing Window
  And the estimator creates typical in graphical takeoff in split window
  When the estimator edits typical in split window
  Then edited typical details should be displayed in audit trail grid after editing typical in split window

  Examples:
  | regionIndustry | 
  | USPro          |

  Scenario: Verify deleting length item and its bends from Create Typical dialog in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a length based item with bends in Primary Drawing Window
  And the estimator selects length item with bends and opens create typical dialog in split window
  When the estimator deletes the length item and bends from typical item grid and creates a typical
  Then the deleted length item and bends should be displayed in audit trail grid
  And the typical should be created with zero values and displayed in audit trail grid

  Examples:
  | regionIndustry | 
  | USPro          |

  Scenario: Editing a typical in split window - count items
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a count based item in Primary Drawing Window
  And the estimator takeoff mulitiple estimate items and create typical in graphical takeoff in split window
  When the estimator edits typical in split window
  Then edited typical details should be displayed in audit trail for count items grid after editing typical in split window

  Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Verify typicals after deleting count annotation from canvas in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a count based item in Primary Drawing Window
  And the estimator create typical in graphical takeoff in split window
  When the estimator deletes the count annotation in canvas
  Then the typical values should be updated in the audit trail grid
  And items should be deleted from edit typical dialog

  Examples:
  | regionIndustry | 
  | USPro          |

@p1 @quantum
Scenario: Verify typicals after deleting length annotation from canvas in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a length based item with bends in Primary Drawing Window
  And the estimator creates a typical with length item and bends and navigates to Primary Drawing Window
  When the estimator deletes the length annotation in canvas
  Then the typical values should be updated in the audit trail grid
  And the item should be deleted from edit typical dialog


  Examples:
  | regionIndustry | 
  | USPro          |


  Scenario: Verify typicals after updating count annotation from canvas in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a count based item in Primary Drawing Window
  And the estimator create typical in graphical takeoff in split window
  When the estimator updates the count annotation in canvas
  Then the typical values should be changed in the audit trail grid after updating count annotation
  And count item values should be updated in edit typical dialog


  Examples:
  | regionIndustry | 
  | USPro          |


@p1 @quantum
  Scenario: Verify typicals after updating length annotation from canvas in split window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator takeoff and commit a length based item with bends in Primary Drawing Window
  And the estimator creates a typical with length item and bends and navigates to Primary Drawing Window
  When the estimator updates the length annotation in canvas
  Then the typical values should be changed in the audit trail grid after updating length annotation
  And length item values should be updated in edit typical dialog


  Examples:
  | regionIndustry | 
  | USPro          |

 Scenario: Verify typicals after updating count annotation from canvas in combined window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator creates typical with count items in combined window
  When the estimator updates the count annotation in canvas in combined window
  Then the typical values should be changed in the audit trail grid after updating count annotation in combined window
  And count item values should be updated in edit typical dialog


  Examples:
  | regionIndustry | 
  | USPro          |

@p1 @quantum
Scenario: Verify typicals after updating length annotation from canvas in combined window
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and uploads a drawing
  And the estimator creates typical with length items in combined window
  When the estimator updates the length annotation in canvas in combined window
  Then the typical values should be changed in the audit trail grid after updating length annotation in combined window
  And length item values should be updated in edit typical dialog


  Examples:
  | regionIndustry | 
  | USPro          |
