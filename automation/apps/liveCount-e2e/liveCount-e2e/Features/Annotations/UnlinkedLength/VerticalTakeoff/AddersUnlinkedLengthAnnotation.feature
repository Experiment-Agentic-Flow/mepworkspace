@AddersUnlinkedLengthAnnotation @ignore
Feature: Adders Unlinked Length Annotation

@unlinkedLengthAddersModeContextMenu
Scenario: Draw unlinked length annotation with adder vertical length by context menu
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <adderValue> by context menu
  Then the estimator validates the unlinked length with adders via Annotation Properties Side Panel for <unitOfMeasure> 

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 33.33      |

@unlinkedLengthAddersModeShortcutKey @ignore
Scenario: Draw unlinked length annotation with adder vertical length by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style with <adderValue> by shortcut key
  Then the estimator validates the unlinked length with adders via Annotation Properties Side Panel for <unitOfMeasure>

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 33.33      |

@updateVerticalAdderUnlinkedLength
Scenario: Update vertical adder length value for placed unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
    When the estimator draws three segment unlinked length annotation on default layer with default style with <adderValue> by shortcut key
  And the estimator selects the annotation
  Then the estimator applies a new vertical adder value in the Annotation Properties Side Panel 
  And the estimator validates the unlinked length with updated adder via the Annotation Properties Side Panel for '<unitOfMeasure>'

        Examples: 
    | regionIndustry | unitOfMeasure                | adderValue |
    | LcSelenium     | Imperial (feet, inches)      | 10.5       |
    | LcSelenium     | Metric (centimeters, meters) | 50.55      |
