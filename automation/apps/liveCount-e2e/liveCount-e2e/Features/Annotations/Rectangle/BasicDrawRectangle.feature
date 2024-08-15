@BasicDrawRectangleAnnotation
Feature: Basic Draw Rectangle Annotation

@BasicDrawRectangleAnnotation  @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a Rectangle Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangle annotation on default layer with default style
  And the estimator updates the rectangle style properties
  Then the estimator copy and pastes the rectangle on the same drawing
  And the estimator locks the rectangle annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @BasicDrawRectangleAnnotation  @copyPaste @resizeAnnotation 
Scenario: Draw a Rectangle Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a rectangle annotation on custom layer with custom style 
  And the estimator resizes the rectangle annotation
  Then the estimator copy and pastes the rectangle on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update Rectangle Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a rectangle annotation on custom layer with custom style 
And the estimator updates the rectangle layer
Then the estimator moves the rectangle to a new location
And the estimator deletes the rectangle annotation

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@scaleChange @move @updateLayer
Scenario: Draw Rectangle and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a rectangle annotation on default layer with default style
And the estimator updates the canvas drawing scale for rectangle
Then estimator calibrates the drawings scale for rectangle
And the estimator updates the drawing page scale for rectangle

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 











































#
#@basicRectangleDrawDefaultLayerAndStyle
#Scenario: Draw rectangle annotation using default layer and style
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a rectangle annotation on default layer with default style
#  And the estimator selects the annotation
#  Then the estimator validates the drawn rectangle annotation
#
#     Examples:  
#   | regionIndustry | unitOfMeasure                | 
#   | LcSelenium     | Imperial (feet, inches)      |
#   
#@basicRectangleDrawCustomLayerAndStyle
#Scenario: Draw rectangle annotation using custom layer and style
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a rectangle annotation on custom layer with custom style  
#  And the estimator selects the annotation
#  Then the estimator validates the drawn rectangle annotation
#  And the estimator deletes the custom style
#
#     Examples:   
#   | regionIndustry | unitOfMeasure                | 
#   | LcSelenium     | Metric (centimeters, meters) |
#
#@basicRectangleUpdateLayerAndStyle
#Scenario: Update Layer and Style for placed rectangle annotation 
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a rectangle annotation on custom layer with custom style
#  And the estimator selects the annotation
#  And the estimator updates layer and style to new value
#  Then the estimator validates the drawn rectangle annotation
#
#     Examples:  
#   | regionIndustry | unitOfMeasure                | 
#   | LcSelenium     | Imperial (feet, inches)      |
#
#@annotationLock @ignore
#Scenario: Lock rectangular annotation via the context menu
#  Given the estimator for LcSelenium has logged in
#  When the estimator locks the rectangular annotation via the context menu
#  Then the estimator validates the annotation is locked via the context menu
