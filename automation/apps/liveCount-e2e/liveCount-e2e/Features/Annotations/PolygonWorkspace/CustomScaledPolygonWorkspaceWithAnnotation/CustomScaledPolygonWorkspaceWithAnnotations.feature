@CustomScalePolygonWorkspaceWithAnnotations
Feature: Draw Annotation in Polygon Workspace with custom scale

@DrawDimensionAnnotationinCustomScaledPolygonWorkspace
Scenario: Draw a dimension annotation in custom scaled polygon workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and custom '<unitOfMeasure>' scale on custom layer with custom style
  And the estimator draws a dimension annotation in the custom scaled polygon workspace
  Then the estimator validates the dimension annotation contained within the custom scaled polygon workspace via the Annotation Properties Side Panel for '<unitOfMeasure>'
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawDimensionAnnotationinCalibratedPolygonWorkspace
Scenario: Draw a dimension annotation in calibrated scale polygon workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a Polygon workspace with default name and calibrated scale on default layer with default style
  And the estimator draws a dimension annotation in the calibrated polygon workspace
  Then the estimator validates the dimension annotation contained within the calibrated polygon workspace via the Annotation Properties Side Panel for '<unitOfMeasure>'

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawUnlinkedLengthAnnotationinCustomScaledPolygonWorkspace
Scenario: Draw an unlinked length annotation in custom scaled polygon workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and custom '<unitOfMeasure>' scale on custom layer with custom style
  And the draws an unlinked length annotation in the custom scaled polygon workspace
  Then the estimator validates the unlinked length annotation contained within the custom scaled polygon workspace via the Annotation Properties Side Panel for '<unitOfMeasure>'
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawUnlinkedLengthAnnotationinCalibratedPolygonWorkspace
Scenario: Draw an unlinked annotation in calibrated scale polygon workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a Polygon workspace with default name and calibrated scale on default layer with default style
  And the draws an unlinked length annotation in the calibrated polygon workspace
  Then the estimator validates the unlinked length annotation contained within the calibrated polygon workspace via the Annotation Properties Side Panel for '<unitOfMeasure>'

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawLinkedLengthAnnotationinCustomScaledPolygonWorkspace
Scenario: Draw a linked length annotation in custom scaled polygon workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and custom '<unitOfMeasure>' scale on custom layer with custom style
  And the draws a linked length annotation in the custom scaled polygon workspace
  Then the estimator validates the linked length annotation contained within the custom scaled polygon workspace via the Annotation Properties Side Panel for '<unitOfMeasure>'
  And the estimator deletes the custom style

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawLinkedLengthAnnotationinCalibratedPolygonWorkspace
Scenario: Draw a linked annotation in calibrated scale polygon workspace
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a Polygon workspace with default name and calibrated scale on default layer with default style
  And the draws a linked length annotation in the calibrated polygon workspace
  Then the estimator validates the linked length annotation contained within the calibrated polygon workspace via the Annotation Properties Side Panel for '<unitOfMeasure>'

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CustomScaledWorkspaceWhichContainsExistingDimensionAnnotation
Scenario: Apply custom scale to an existing polygon workspace which contains a dimension annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator draws a dimension annotation within the placed polygon workspace
  And the estimator selects the existing polygon workspace and applies a custom scale
  And the estimator selects the dimension annotation
  Then the estimator validates the existing dimension annotation properties after custom scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibratedWorkspaceWhichContainsExistingDimensionAnnotation
Scenario: Calibrate an existing placed polygon workspace which contains a dimension annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator draws a dimension annotation within the placed polygon workspace
  And the estimator selects the existing polygon workspace and calibrates the scale
  And the estimator selects the dimension annotation
  Then the estimator validates the existing dimension annotation properties after calibrated scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @CustomScaledWorkspaceWhichContainsExistingUnlinkedLengthAnnotation
Scenario: Apply custom scale to an existing polygon workspace which contains an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator draws an unlinked length annotation within the placed polygon workspace
  And the estimator selects the existing polygon workspace and applies a custom scale
  And the estimator selects the unlinked length annotation
  Then the estimator validates the existing unlinked length annotation properties after custom scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibratedWorkspaceWhichContainsExistingUnlinkedLengthAnnotation
Scenario: Calibrate an existing placed polygon workspace which contains an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator draws an unlinked length annotation within the placed polygon workspace
  And the estimator selects the existing polygon workspace and calibrates the scale
  And the estimator selects the unlinked length annotation
  Then the estimator validates the existing unlinked length annotation properties after calibrated scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @ignore @CustomScaledWorkspaceWhichContainsExistingLinkedLengthAnnotation
Scenario: Apply custom scale to an existing polygon workspace which contains a linked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator draws a linked length annotation within the placed polygon workspace
  And the estimator selects the existing polygon workspace and applies a custom scale
  And the estimator selects the linked length annotation
  Then the estimator validates the existing linked length annotation properties after custom scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @CalibratedWorkspaceWhichContainsExistingLinkedLengthAnnotation
Scenario: Calibrate an existing placed polygon workspace which contains a linked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a polygon workspace with default name and scale on default layer with default style
  And the estimator draws a linked length annotation within the placed polygon workspace
  And the estimator selects the existing polygon workspace and calibrates the scale
  And the estimator selects the linked length annotation
  Then the estimator validates the existing linked length annotation properties after calibrated scale applied

  Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
