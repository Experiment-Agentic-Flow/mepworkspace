Feature: EditTakeoffItem

As an estimator, I want to be able to edit the takeoff item after I have added it to the Takeoff Manager

Scenario: Update Description of a Takeoff Item in the Takeoff Manager Table
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  When the estimator modifies the description of the recently added takeoff item
  And presses the tab key
  Then the updated description should be displayed in the takeoff manager

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |

@ignore
Scenario: When at least one of the Quantities in a Takeoff Item is linked to an annotation, the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table.
  Given the estimator for <regionIndustry> has logged in
  When the estimator performs a takeoff for a Window-based Item with the Count quantity field linked to an annotation on the drawing
  Then the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |

@ignore
Scenario: The quantity field can't be manually edited when there is an annotation linked to it
  Given the estimator for <regionIndustry> has logged in
  When the estimator performs a takeoff for a Window-based Item with the Count quantity field linked to an annotation on the drawing
  Then the Count quantity cell cannot be manually edited

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |

@ignore
Scenario: If there are no linked annotations, the estimator should be allowed to manually input a value into a takeoff quantity cell.
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with the Count quantity field linked to an annotation on the drawing
  When the estimator enters a value into the Width quantity cell of the recently added takeoff item
  And presses the tab key
  Then the entered value should be displayed in the takeoff manager

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |
