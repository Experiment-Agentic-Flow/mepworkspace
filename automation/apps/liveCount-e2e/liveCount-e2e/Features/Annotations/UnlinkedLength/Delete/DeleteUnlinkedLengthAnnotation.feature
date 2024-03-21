@DeleteUnlinkedLengthAnnotation @ignore
Feature: Delete Unlinked Length Annotation

@deletePoint
Scenario: Delete points in unlinked length run by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes a single point in length run by context menu
  And the estimator selects the annotation
  Then the estimator validates the unlinked length with deleted point via Annotation Properties Side Panel for '<unitOfMeasure>'  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@deletePoint @ignore
Scenario: Delete points in unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And the estimator deletes a single point in length run by shortcut key
  And the estimator selects the annotation
  Then the estimator validates the unlinked length with deleted point via Annotation Properties Side Panel for '<unitOfMeasure>'   

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@deleteAnnotationGroup
Scenario: Delete unlinked length annotation group
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator selects the annotation
  And the estimator deletes the annotation via shift delete keys
  Then the estimator validates the toaster 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
