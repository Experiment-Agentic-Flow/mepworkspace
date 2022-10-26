@LinkToEstimatingUnlinkedLengthAnnotation
Feature: Link To Estimating Unlinked Length Annotation

@ignore @linkUnlinkedAnnotation
Scenario: Link an unlinked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style 
  And  the estimator links the sernlinked annotation to estimating
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
