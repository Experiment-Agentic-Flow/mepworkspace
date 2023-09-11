Feature: EditTakeoffItem

Scenario: Update Description of a Takeoff Item in the Takeoff Manager Table
  Given the estimator is on the graphical takeoff page
  And the estimator has added a new Takeoff Item
  When the estimator modifies the description of the recently added takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager

  Examples:
    | estimator  |
    | VnQAPoovin |

Scenario: When at least one of the Quantities in a Takeoff Item is linked to an annotation, the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel.
  Given the estimator is on the graphical takeoff page
  And the New Takeoff Item side panel is opened
  * the estimator has entered the Takeoff Item Description
  * selected Window from the Item Type dropdown menu
  When the estimator links the Count quantity to an annotation on the drawing
  Then the estimator shouldn't be able to change the Item Type in the New Takeoff Item side panel

  Examples:
    | estimator  |
    | VnQAPoovin |

@ignore
Scenario: When at least one of the Quantities in a Takeoff Item is linked to an annotation, the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table.
  Given the estimator is on the graphical takeoff page
  And the New Takeoff Item side panel is opened
  * the estimator has entered the Takeoff Item Description
  * selected Window from the Item Type dropdown menu
  When the estimator links the Count quantity to an annotation on the drawing
  And clicks the Add Takeoff button
  Then the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table

  Examples:
    | estimator  |
    | VnQAPoovin |
