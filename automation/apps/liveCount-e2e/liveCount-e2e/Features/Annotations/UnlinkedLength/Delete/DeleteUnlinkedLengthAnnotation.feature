@DeleteUnlinkedLengthAnnotation
Feature: Delete Unlinked Length Annotation

@ignore @deletePoint
Scenario: Delete points in unlinked length run by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes 1 point by context menu
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deletePoint
Scenario: Delete points in unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes 1 point by shortcut key
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @deleteAnnotationGroup
Scenario: Delete unlinked length annotation group
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes the annotation group
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
