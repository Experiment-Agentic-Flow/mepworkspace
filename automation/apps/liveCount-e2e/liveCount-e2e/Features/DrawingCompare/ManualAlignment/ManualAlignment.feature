@DrawingCompare @ManualAlignment @ignore
Feature: Drawing Compare - Manual Alignment

@DrawingCompareManualAlignmentNoAnnotations
Scenario: Perform a Drawing Compare with Manual Alignment and verify compare completes
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  And the estimator launches takeoff
  When the estimator performs a drawing compare with manual alignment
  Then the estimator validates the first drawing used in compare obtains _old prefix

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DrawingCompareLinkedLength @ManualAlignment
Scenario: Perform a Drawing Compare with Linked Length and verify annotations
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  And the estimator draws one segment linked length annotation on default layer with default style 
  When the estimator performs a drawing compare with manual alignment
  And the estimator selects the annotation on resulting manual compare to drawing
  Then the estimator validates the linked one segment on compare to drawing for '<unitOfMeasure>'
  And the estimator switches to the first drawing used in compare
  And the estimator selects the annotation on old drawing revision
  And the estimator validates the unlinked one segment length on old drawing revision for '<unitOfMeasure>' 

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@SavedOverlay @ManualAlignment
Scenario: Perform a Drawing Compare with manual alignment and verify saved overlay
  Given the estimator for LcSelenium has logged in
  When estimator views the side panel after completing a drawing compare with manual alignment
  Then the estimator validates the saved overlay is created
