Feature: DeleteTakeoffItem

As an estimator, I want to be able to delete an item from the takeoff manager

Scenario: Delete a Takeoff Item that does not have annotations linked
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with manually entered quantity values
  When the estimator selects an item in the Takeoff Manager Table
  And clicks on delete icon and click  Yes Delete button in the prompt
  Then the delete confirmation toast should be displayed

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Imperial (feet, inches)      |

Scenario: Delete a Takeoff Item that has annotations linked
  Given the estimator for <regionIndustry> has logged in
  And performed a takeoff for a Window-based Item with the Count quantity field linked to an annotation on the drawing
  When the estimator selects an item in the Takeoff Manager Table
  And clicks on delete icon and click  Yes Delete button in the prompt
  Then the delete confirmation toast should be displayed
  And the annotation linked to the Count quantity field should be deleted

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaVenkat     | Metric (centimeters, meters) |

