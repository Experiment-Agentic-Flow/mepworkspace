@SplitlinkedManualCountAnnotation @ignore
Feature: Split Linked Manual Count Annotation

@splitLength
Scenario: Split an existing unlinked manual count point group
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  Then the estimator splits two points from the manual counted point group
  And the estimator validates the first linked point group created by split via Annotation Properties Side Panel
  And the estimator validates the second unlinked point group created by split via Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
