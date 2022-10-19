@CopypasteRectangularWorkspaceAnnotation
Feature: Copy and Paste Rectangular Workspace Annotation

@ignore @copyPasteDrawRectangularWorkspaceDefaultLayerStyleSameDrawing
Scenario: Copy Paste a rectangular workspace on same drawing with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on same drawing
  And the estimator selects the annotation at pasted location
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @copyPasteDrawRectangularWorkspaceCustomLayerStyleSameDrawing
Scenario: Copy Paste a rectangular workspace on same drawing with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on custom layer with custom style
  And the estimator copy and pastes the rectangular workspace on same drawing
  And the estimator selects the annotation at pasted location
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @copyPasteDrawRectangularWorkspaceCustomNameAndScaleSameDrawing
Scenario: Copy Paste a rectangular workspace on same drawing with custom name and custom scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with custom name and custom scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on same drawing
  And the estimator selects the annotation at pasted location
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


  @ignore @copyPasteDrawRectangularWorkspaceDefaultLayerStyleSameDrawing
Scenario: Copy Paste a rectangular workspace on different drawing with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on different drawing
  And the estimator selects the annotation at pasted location
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @copyPasteDrawRectangularWorkspaceCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a rectangular workspace on different drawing with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on custom layer with custom style
  And the estimator copy and pastes the rectangular workspace on different drawing
  And the estimator selects the annotation at pasted location
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @copyPasteDrawRectangularWorkspaceCustomNameAndScaledifferentDrawing
Scenario: Copy Paste a rectangular workspace on different drawing with custom name and custom scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with custom name and custom scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on different drawing
  And the estimator selects the annotation at pasted location
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
