@BasicDrawDimensionAnnotation
Feature: Basic Draw Dimension Annotation

@basicDimensionAnnotation
Scenario: Draw a Dimension Annotation with default name and scale on default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
  And the estimator selects the dimension annotation
  Then the estimator validates the dimension annotation drawn on default layer and style
  
  Examples: 
    | unitOfMeasure                | 
    #| Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@basicDimensionAnnotation
Scenario: Draw a Dimension Annotation with default name and scale on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on custom layer with custom style 
  And the estimator selects the dimension annotation
  Then the estimator validates the dimension annotation drawn on custom layer and style
  And the estimator deletes the custom style
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    #| Metric (centimeters, meters) |

@DimensionAnnotationDrawPolarMode @ignore
Scenario: Draw a dimension annotation with active polar mode using default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing, activates polar mode then draws a dimension annotation on default layer with default style
  And the estimator selects the dimension annotation drawn with polar active
  Then the estimator validates the dimension annotation drawn with polar mode on default layer and style
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    #| Metric (centimeters, meters) |

@annotationLock
Scenario: Lock dimension annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the dimension annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
