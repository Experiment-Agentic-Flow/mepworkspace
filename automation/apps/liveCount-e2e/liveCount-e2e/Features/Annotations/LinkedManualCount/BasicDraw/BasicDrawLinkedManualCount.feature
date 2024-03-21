@LinkedManualCountAnnotation @ignore
Feature: Linked Manual Count Annotation Create and Modify

@basicDrawlinkedManualCount
Scenario: Draw a 5 point linked manual count annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel 
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawlinkedManualCount @customLayerStyle
Scenario: Draw a 5 point linked manual count annotation using custom layer and custom style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the linked five point manual count group on custom layer and custom style via the Annotation Properties Side Panel
  And the estimator deletes the custom style
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@LinkedManualCountDrawPolarMode
Scenario: Draw a 5 point linked manual count annotation with active polar mode using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator activates polar mode then draws a five point linked manual count annotation on default layer with default style 
  And the estimator selects the linked manual count annotation drawn with polar mode
  Then the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel
  And the estimator brings the polar mode checkbox to default state
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@annotationLock
Scenario: Lock linked manual count annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the linked manual count annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
