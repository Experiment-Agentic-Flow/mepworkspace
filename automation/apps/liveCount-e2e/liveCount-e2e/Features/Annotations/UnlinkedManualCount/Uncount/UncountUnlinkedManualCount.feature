@UncountUnlinkedManualCountAnnotation @ignore
Feature: Uncount Unlinked Manual Count Annotation

@uncountManualCountPoint
Scenario: Uncount points in placed unlinked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style 
  Then the estimator uncounts one point by annotation properties
  And the estimator validates the unlinked manual count point group with uncounted point via the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@uncountPoints
Scenario: Uncount points in placed unlinked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style 
  Then the estimator uncounts one point by default shortcut key
  And the estimator validates the unlinked manual count point group with uncounted point via the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
