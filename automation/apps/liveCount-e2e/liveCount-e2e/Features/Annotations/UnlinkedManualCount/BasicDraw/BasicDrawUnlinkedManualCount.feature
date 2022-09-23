@UnlinkedManualCountAnnotation
Feature: Unlinked Manual Count Annotation Create and Modify

@basicDrawUnlinkedManualCount
Scenario: Draw a 5 point unlinked manual count annotation using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel 
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawUnlinkedManualCount @customLayerStyle
Scenario: Draw a 5 point unlinked manual count annotation using custom layer and custom style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the unlinked five point manual count group on custom layer and custom style via the Annotation Properties Side Panel
  And the estimator deletes the custom style
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @UnlinkedManualCountDrawPolarMode
Scenario: Draw a 5 point unlinked manual count annotation with active polar mode using default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  And the estimator sets polarAngle and activates it on canvas
  When the estimator draws a five point unlinked manual count annotation on default layer with default style  
  And the estimator selects the annotation
  Then the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel   
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
