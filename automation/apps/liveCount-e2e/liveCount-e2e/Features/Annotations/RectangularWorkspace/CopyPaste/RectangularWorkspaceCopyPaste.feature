@CopypasteRectangularWorkspaceAnnotation @ignore
Feature: Copy and Paste Rectangular Workspace Annotation

 @copyPasteDrawRectangularWorkspaceDefaultLayerStyleSameDrawing
Scenario: Copy Paste a rectangular workspace on same drawing with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on same drawing
  And the estimator selects the workspace at pasted location
  Then the estimator validates the rectangular workspace pasted with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

  @copyPasteDrawRectangularWorkspaceCustomLayerStyleSameDrawing
Scenario: Copy Paste a rectangular workspace on same drawing with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on custom layer with custom style
  And the estimator copy and pastes the rectangular workspace on same drawing
  And the estimator selects the workspace at pasted location
  Then the estimator validates the rectangular workspace pasted with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

  @copyPasteDrawRectangularWorkspaceCustomNameAndScaleSameDrawing
Scenario: Copy Paste a rectangular workspace on same drawing with custom name and custom scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with custom name and custom <unitOfMeasure >scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on same drawing
  And the estimator selects the workspace at pasted location
  Then the estimator validates the rectangular workspace pasted with custom name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@copyPasteDrawRectangularWorkspaceDefaultLayerStyleDifferentDrawing
Scenario: Copy Paste a rectangular workspace on different drawing with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on different drawing
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @copyPasteDrawRectangularWorkspaceCustomLayerStyleDifferentDrawing
Scenario: Copy Paste a rectangular workspace on different drawing with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on custom layer with custom style
  And the estimator copy and pastes the rectangular workspace on different drawing
  Then the estimator validates the rectangular workspace pasted on different drawing with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@copyPasteDrawRectangularWorkspaceCustomNameAndScaledifferentDrawing
Scenario: Copy Paste a rectangular workspace on different drawing with custom name and custom scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with custom name and custom <unitOfMeasure >scale on default layer with default style
  And the estimator copy and pastes the rectangular workspace on different drawing
  Then the estimator validates the rectangular workspace pasted with custom name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
