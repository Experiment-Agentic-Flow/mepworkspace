@PolygonWorkspaceAnnotation
Feature: Basic Draw Polygon Workspace Annotation

@BasicDrawPolygonWorkspaceAnnotation @updateStyle @copyPaste @lockAnnotation
Scenario: Draw a polygon workspace with default name and scale on default layer and style, copy paste and lock annotation
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator updates the polygon workspace style properties
  Then the estimator copy and pastes the polygon workspace on the same drawing
  And the estimator locks the polygon workspace annotation via the context menu

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |

@BasicDrawPolygonWorkspaceAnnotation @copyPasteNewDrawing @deletesAnnotation 
Scenario: Draw a polygon workspace with custom name and scale on custom layer and style, update layer style properties and then copy paste to new drawing 
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon workspace with custom name and scale on custom layer and style
  And the estimator updates the polygon workspace layer
  Then the estimator copy and pastes the polygon workspace to a new drawing
  And the estimator deletes the polygon workspace
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@BasicDrawPolygonWorkspaceAnnotation @customScale 
Scenario: Draw polygon workspace with non-drawing scale and verify annotations drawn within follow its scale
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon workspace with default name and custom scale on default layer with default style
  Then the estimator draws annotations within the custom scaled polygon workspace
  And the estimator deletes the polygon workspace and verifies annotation quantities

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@BasicDrawPolygonWorkspaceAnnotation @updateScale  
Scenario: Update scale for existing polygon workspace and verify quantity update for all annotations contained within workspace
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon workspace on default scale and annotations within workspace
  Then the estimator updates the polygon workspace scale and checks updated quantities for all annotations within the workspace
  And the estimator calibrates the polygon workspace scale and checks updated quantities for all annotations within the workspace

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Metric (centimeters, meters) |

@BasicDrawPolygonWorkspaceAnnotation @resizeAnnotation 
Scenario: Resize an existing polygon workspace with custom scale and verify quantity update for all annotations now contained within workspace
  Given the estimator for LcSelenium has logged in
  When the estimator draws a polygon workspace with custom scale containing no annotatoins
  Then the estimator draws annotations outside the custom scaled polygon workspace
  And the estimator resizes the polygon workspace so that all annotations are now contained within the workspace

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |
