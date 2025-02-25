Feature: BatchDrawingVersioning

  Validating the Batch Drawing Versioning Process

Scenario: Validating Batch Drawing Versioning Workflow
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings to create a batch drawing
  When the estimator selects a drawing to version
  Then the drawing should be versioned successfully

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
