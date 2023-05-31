@LinkeViews
Feature: Linked Manual Count Annotation Create and Retrieve

@basicDrawlinkedManualCount
Scenario: Draw a linked view on same drawing and retrieve view
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked view on same drawing
  And the estimator retrieves the linked view on same drawing
  #Then the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel 
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcQaRyan     | Imperial (feet, inches)      | 
    | LcQaRyan     | Metric (centimeters, meters) |
