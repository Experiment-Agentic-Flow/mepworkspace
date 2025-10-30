@LinkToEstimatingUnlinkedLengthAnnotation @ignore
Feature: Link To Estimating Unlinked Length Annotation

@basicLinkedLengthDraw @linkUnlinkedAnnotation
Scenario: Link an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment length annotation on default layer with default style 
  And the estimator links the unlinked length annotation to estimating
  And the estimator selects the annotation
  Then the estimator validates the three segment length Annotation Properties Side Panel
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
