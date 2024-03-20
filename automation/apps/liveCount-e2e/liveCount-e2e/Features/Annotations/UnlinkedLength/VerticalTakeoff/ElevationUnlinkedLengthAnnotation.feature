@ElevationUnlinkedLengthAnnotation @ignore
Feature: Elevation Unlinked Length Annotation

 @unlinkedLengthElevationModeContextMenu
Scenario: Draw unlinked length annotation with elevation vertical length by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <elevationValue> by the context menu
  Then the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | elevationValue |
    | LcSelenium     | Imperial (feet, inches)      | 20.05          |
    | LcSelenium     | Metric (centimeters, meters) | -30.33         |

 @unlinkedLengthElevationModeContextShortCutKey @ignore
Scenario: Draw unlinked length annotation with elevation vertical length by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <elevationValue> by the shortcut key
  Then the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | elevationValue |
    | LcSelenium     | Imperial (feet, inches)      | 20.05          |
    | LcSelenium     | Metric (centimeters, meters) | -30.33         |

 @updateVerticalElevationUnlinkedLength
Scenario: Update vertical elevation length value for placed unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
 When the estimator draws three segment unlinked length annotation on default layer with default style with <elevationValue> by the context menu
  And the estimator selects the annotation
  Then the estimator applies a new vertical adder elevation value in the Annotation Properties Side Panel 
  And the estimator validates the unlinked length with updated elevation via the Annotation Properties Side Panel for '<unitOfMeasure>'

        Examples: 
    | regionIndustry | unitOfMeasure                | elevationValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |

