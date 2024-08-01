@BasicDrawPolygonAnnotation 
Feature: Basic Draw Polygon Annotation


@basicDrawPolygonAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a Polygon Annotation on default layer and style, update style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon annotation on default layer with default style
  And the estimator updates the polygon style properties
  Then the estimator copy and pastes the polygon on the same drawing
  And the estimator locks the polygon annotation via the context menu

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

 @basicDrawNoteAnnotation @copyPaste @resizeAnnotation 
Scenario: Draw a Polygon Annotation with on custom layer and style, resize and copy paste
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon annotation on custom layer with custom style 
  And the estimator resizes the polygon annotation
  Then the estimator copy and pastes the polygon on a different drawing
  And the estimator deletes the custom style

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

@annotationLock @move @updateLayer
Scenario: Update Polygon Annotation Layer, Move and Delete Annotation
Given the estimator for LcSelenium has logged in
When the estimator draws a polygon annotation on custom layer with custom style 
And the estimator updates the polygon layer
Then the estimator moves the polygon to a new location
And the estimator deletes the polygon annotation

  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 

@scaleChange @move @updateLayer
Scenario: Draw Polygon with polar mode and update drawing scale
Given the estimator for LcSelenium has logged in
When the estimator draws a polygon annotation on default layer with default style using polar mode
And the estimator updates the canvas drawing scale
Then estimator calibrates the drawings scale
And the estimator updates the drawing page scale

  Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |





#@basicPolygonAnnotation
#Scenario: Draw a Polygon Annotation with default name and scale on default layer and style
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a polygon annotation on default layer with default style
#  And the estimator selects the annotation
#  Then the estimator validates the drawn polygon annotation drawn 
#
#  Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Imperial (feet, inches)      | 
#
#@basicPolygonAnnotation
#Scenario: Draw a Polygon Annotation with default name and scale on custom layer and style
#  Given the estimator for <regionIndustry> has logged in
#  And the estimator creates a new <unitOfMeasure> job
#  And the estimator uploads the drawing and set <unitOfMeasure> scale
#  When the estimator draws a polygon annotation on custom layer with custom style 
#  And the estimator selects the annotation
#  Then the estimator validates the drawn polygon annotation drawn 
#  And the estimator deletes the custom style
#
#  Examples: 
#    | regionIndustry | unitOfMeasure                | 
#    | LcSelenium     | Metric (centimeters, meters) |
#
#@annotationLock @ignore
#Scenario: Lock polygon annotation via the context menu
#  Given the estimator for LcSelenium has logged in
#  When the estimator locks the polygon annotation via the context menu
#  Then the estimator validates the annotation is locked via the context menu
