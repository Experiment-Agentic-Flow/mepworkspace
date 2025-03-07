Feature: BatchDrawingVersioning

  Validating the Batch Drawing Versioning Process

Scenario: Validating Batch Drawing Versioning Workflow
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings to create a batch drawing
  When the estimator selects a drawing to version <versionCount> times
  Then the drawing should be versioned successfully <versionCount> times

    Examples: 
  | unitOfMeasure           | versionCount |
  | Imperial (feet, inches) | 1            |
  

Scenario: Verify Previously Versioned Drawing is Updated to the Next Version When Re-Versioned
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings to create a batch drawing
  When the estimator selects a drawing to version <versionCount> times
  Then the drawing should be versioned successfully <versionCount> times

    Examples: 
    | unitOfMeasure           | versionCount |
    | Imperial (feet, inches) | 2            |


