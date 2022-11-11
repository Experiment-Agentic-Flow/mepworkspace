@CalibrateRectangularWorkspaceAnnotation
Feature: Calibrate Rectangular Workspace Annotation

@CalibrateRectangularWorkspace
Scenario: Draw a rectangular workspace with default name and calibrated scale on default layer and style 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and calibrated scale on default layer with default style
  And the estimator selects the rectangular workspace
  Then the estimator validates the rectangular workspace with default name and calibrated drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@CalibrateRectangularWorkspace
Scenario: Draw a rectangular workspace with default name and calibrated scale on custom layer and style 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and calibrated scale on custom layer with custom style
  And the estimator selects the rectangular workspace
  Then the estimator validates the rectangular workspace with default name and calibrated drawn on custom layer and style via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibrateRectangularWorkspace
Scenario: Calibrate an existing placed rectangular workspace with default name and scale on default layer and style 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator selects the workspace and calibrates the placed workspace scale
  Then the estimator validates the rectangular workspace with default name and calibrated drawn on default layer and style via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibrateRectangularWorkspace
Scenario: Calibrate an existing placed rectangular workspace which contains an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws one segment unlinked length annotation on default layer with default style
  And the estimator selects the workspace and calibrates the placed workspace scale
  Then the estimator validates the unlinked length annotation properties

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @CalibrateRectangularWorkspace
Scenario: Calibrate an existing placed rectangular workspace which contains a linked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws one segment linked length annotation on default layer with default style
  And the estimator selects the workspace and calibrates the placed workspace scale
  Then the estimator validates the linked length annotation properties

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

