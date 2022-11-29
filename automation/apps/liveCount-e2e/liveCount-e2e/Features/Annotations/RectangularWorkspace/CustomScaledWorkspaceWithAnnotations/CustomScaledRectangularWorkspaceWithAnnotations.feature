@CustomScaleRectangularWorkspaceWithAnnotations
Feature: Draw Annotation in Workspace with custom scale

@DrawDimensionAnnotationinCustomScaledRectangularWorkspace
Scenario: Draw a dimension annotation in custom scaled rectangular workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and custom <unitOfMeasure >scale on custom layer with custom style
  And the draws a dimension annotation in the custom scaled rectangular workspace
  Then the estimator validates the dimension annotation contained within the custom scaled rectangular workspace via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawDimensionAnnotationinCalibratedRectangularWorkspace
Scenario: Draw a dimension annotation in calibrated scale rectangular workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and calibrated scale on default layer with default style
  And the draws a dimension annotation in the calibrated rectangular workspace
  Then the estimator validates the dimension annotation contained within the calibrated rectangular workspace via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawUnlinkedLengthAnnotationinCustomScaledRectangularWorkspace
Scenario: Draw an unlinked length annotation in custom scaled rectangular workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and custom <unitOfMeasure >scale on custom layer with custom style
  And the draws an unlinked length annotation in the custom scaled rectangular workspace
  Then the estimator validates the unlinked length annotation contained within the custom scaled rectangular workspace via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawUnlinkedLengthAnnotationinCalibratedRectangularWorkspace
Scenario: Draw an unlinked annotation in calibrated scale rectangular workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and calibrated scale on default layer with default style
  And the draws an unlinked length annotation in the calibrated rectangular workspace
  Then the estimator validates the unlinked length annotation contained within the calibrated rectangular workspace via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawLinkedLengthAnnotationinCustomScaledRectangularWorkspace
Scenario: Draw a linked length annotation in custom scaled rectangular workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and custom <unitOfMeasure >scale on custom layer with custom style
  And the draws a linked length annotation in the custom scaled rectangular workspace
  Then the estimator validates the linked length annotation contained within the custom scaled rectangular workspace via the Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawLinkedLengthAnnotationinCalibratedRectangularWorkspace
Scenario: Draw a linked annotation in calibrated scale rectangular workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and calibrated scale on default layer with default style
  And the draws a linked length annotation in the calibrated rectangular workspace
  Then the estimator validates the linked length annotation contained within the calibrated rectangular workspace via the Annotation Properties Side Panel for <unitOfMeasure>

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CustomScaledWorkspaceWhichContainsExistingDimensionAnnotation
Scenario: Apply custom scale to an existing rectangular workspace which contains a dimension annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws a dimension annotation within the placed rectangular workspace
  And the estimator selects the existing rectangular workspace and applies a custom scale
  And the estimator selects the dimension annotation
  Then the estimator validates the existing dimension annotation properties after custom scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibratedWorkspaceWhichContainsExistingDimensionAnnotation
Scenario: Calibrate an existing placed rectangular workspace which contains a dimension annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws a dimension annotation within the placed rectangular workspace
  And the estimator selects the existing rectangular workspace and calibrates the scale
  And the estimator selects the dimension annotation
  Then the estimator validates the existing dimension annotation properties after calibrated scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @CustomScaledWorkspaceWhichContainsExistingUnlinkedLengthAnnotation
Scenario: Apply custom scale to an existing rectangular workspace which contains an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws an unlinked length annotation within the placed rectangular workspace
  And the estimator selects the existing rectangular workspace and applies a custom scale
  And the estimator selects the unlinked length annotation
  Then the estimator validates the existing unlinked length annotation properties after custom scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibratedWorkspaceWhichContainsExistingUnlinkedLengthAnnotation
Scenario: Calibrate an existing placed rectangular workspace which contains an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws an unlinked length annotation within the placed rectangular workspace
  And the estimator selects the existing rectangular workspace and calibrates the scale
  And the estimator selects the unlinked length annotation
  Then the estimator validates the existing unlinked length annotation properties after calibrated scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @CustomScaledWorkspaceWhichContainsExistingLinkedLengthAnnotation
Scenario: Apply custom scale to an existing rectangular workspace which contains a linked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws a linked length annotation within the placed rectangular workspace
  And the estimator selects the existing rectangular workspace and applies a custom scale
  And the estimator selects the linked length annotation
  Then the estimator validates the existing linked length annotation properties after custom scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibratedWorkspaceWhichContainsExistingLinkedLengthAnnotation
Scenario: Calibrate an existing placed rectangular workspace which contains a linked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a rectangular workspace with default name and scale on default layer with default style
  And the estimator draws a linked length annotation within the placed rectangular workspace
  And the estimator selects the existing rectangular workspace and calibrates the scale
  And the estimator selects the linked length annotation
  Then the estimator validates the existing linked length annotation properties after calibrated scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
