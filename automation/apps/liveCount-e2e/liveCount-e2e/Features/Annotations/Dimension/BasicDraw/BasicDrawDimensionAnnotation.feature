@BasicDrawDimensionAnnotation
Feature: Basic Draw Dimension Annotation



@BasicDrawDimensionAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a dimension Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a dimension annotation on default layer with default style
  And the estimator updates the dimension style properties
  Then the estimator copy and pastes the dimension on the same drawing
  And the estimator locks the dimension annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @BasicDrawDimensionAnnotation @copyPaste @resizeAnnotation 
Scenario: Draw a dimension Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a dimension annotation on custom layer with custom style 
  And the estimator resizes the dimension annotation
  Then the estimator copy and pastes the dimension on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update dimension Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a dimension annotation on custom layer with custom style 
And the estimator updates the dimension layer
Then the estimator moves the dimension to a new location
And the estimator deletes the dimension annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw dimension with polar mode and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a dimension annotation on default layer with default style using polar mode
And the estimator updates the canvas drawing scale for the dimension annotation
Then estimator calibrates the drawings scale for the dimension annotation
And the estimator updates the drawing page scale for the dimension annotation

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 


#@basicDimensionAnnotation
#Scenario: Draw a Dimension Annotation with default name and scale on default layer and style
#  Given the estimator for LcSelenium has logged in
#  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
#  And the estimator selects the dimension annotation
#  Then the estimator validates the dimension annotation drawn on default layer and style
#  
#  Examples: 
#    | unitOfMeasure                | 
#    #| Imperial (feet, inches)      | 
#    | Metric (centimeters, meters) |
#
#@basicDimensionAnnotation
#Scenario: Draw a Dimension Annotation with default name and scale on custom layer and style
#  Given the estimator for LcSelenium has logged in
#  When the estimator upload a single page drawing and draws a dimension annotation on custom layer with custom style 
#  And the estimator selects the dimension annotation
#  Then the estimator validates the dimension annotation drawn on custom layer and style
#  And the estimator deletes the custom style
#  
#  Examples: 
#    | unitOfMeasure                | 
#    | Imperial (feet, inches)      | 
#    #| Metric (centimeters, meters) |
#
#@DimensionAnnotationDrawPolarMode @ignore
#Scenario: Draw a dimension annotation with active polar mode using default layer and style
#  Given the estimator for LcSelenium has logged in
#  When the estimator upload a single page drawing, activates polar mode then draws a dimension annotation on default layer with default style
#  And the estimator selects the dimension annotation drawn with polar active
#  Then the estimator validates the dimension annotation drawn with polar mode on default layer and style
#  
#  Examples: 
#    | unitOfMeasure                | 
#    | Imperial (feet, inches)      | 
#    #| Metric (centimeters, meters) |
#
#@annotationLock
#Scenario: Lock dimension annotation via the context menu
#  Given the estimator for LcSelenium has logged in
#  When the estimator locks the dimension annotation via the context menu
#  Then the estimator validates the annotation is locked via the context menu
