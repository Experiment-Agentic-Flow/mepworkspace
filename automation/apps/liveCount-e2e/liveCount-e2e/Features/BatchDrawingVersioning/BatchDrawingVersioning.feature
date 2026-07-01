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


Scenario:Verify that drawing names cannot be blank for both current and previous versions
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings and selects a drawing to version <versionCount> times
  When the estimator choose to Clear the name of the current drawing and previous drawing
  Then the validation error message Drawing name is required should be displayed

  Examples: 
  | unitOfMeasure           | versionCount |
  | Imperial (feet, inches) | 1            |


Scenario:Verify that drawing names cannot be duplicated for both current and previous versions
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings and selects a drawing to version <versionCount> times
  When the estimator choose to Update the name of the current drawing and previous drawing
  Then the validation error message Drawing number and name combination must be unique should be displayed

  Examples: 
  | unitOfMeasure           | versionCount |
  | Imperial (feet, inches) | 1            |

@ignore
Scenario:Verify that drawing version number can be duplicated for both current and previous versions
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings and selects a drawing to version <versionCount> times
  When the estimator choose to duplicate the version number of the current drawing and previous drawing
  Then the version number of the drawing should duplicate successfully

  Examples: 
  | unitOfMeasure           | versionCount |
  | Imperial (feet, inches) | 1            |

@ignore
Scenario:Verify that drawing version number can be edited for both current and previous versions
  Given the estimator for LcSelenium has logged in
  And the estimator uploads multiple drawings and selects a drawing to version <versionCount> times
  When the estimator choose to edit the version number of the current drawing and previous drawing
  Then the version number of the drawing should edit successfully

  Examples: 
  | unitOfMeasure           | versionCount |
  | Imperial (feet, inches) | 1            |
