@BasicDrawNoteAnnotation @ignore
Feature: Basic Draw Note Annotation

@basicDrawNoteAnnotation
Scenario: Draw a Note Annotation with custom text on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a note annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the note annotation drawn on default layer and style via the Annotation Properties Side Panel

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawNoteAnnotation
Scenario: Draw a Note Annotation with custom text on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a note annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the note annotation drawn on custom layer and style via the Annotation Properties Side Panel
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@annotationLock
Scenario: Lock note annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the note annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
