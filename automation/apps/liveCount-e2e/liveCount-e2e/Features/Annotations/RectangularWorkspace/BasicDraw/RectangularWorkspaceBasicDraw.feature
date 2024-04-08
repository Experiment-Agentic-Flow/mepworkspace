@RectangularWorkspaceAnnotation 
Feature: Basic Draw Rectangular Workspace Annotation

@basicDrawRectangularWorkspace @ignore
Scenario: Draw a rectangular workspace with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the rectangular workspace with default name and scale drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawRectangularWorkspace @ignore
Scenario: Draw a rectangular workspace with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the rectangular workspace with default name and scale drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawRectangularWorkspace
Scenario: Draw a rectangular workspace with custom name and default scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with custom name and default scale on default layer with default style 
  And the estimator selects the annotation
  Then the estimator validates the rectangular workspace with custom name and default scale drawn on default layer and style via the Annotation Properties Side Panel

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    #| LcSelenium     | Metric (centimeters, meters) |

@basicDrawRectangularWorkspace
Scenario: Draw a rectangular workspace with default name and custom scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and custom <unitOfMeasure >scale on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the rectangular workspace with default name and custom scale drawn on custom layer and style via the Annotation Properties Side Panelfor <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    #| LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@annotationLock @ignore
Scenario: Lock rectangular workspace annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the rectangular workspace annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
