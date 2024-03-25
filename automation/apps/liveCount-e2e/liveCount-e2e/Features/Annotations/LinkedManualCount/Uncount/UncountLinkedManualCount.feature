@UncountlinkedManualCountAnnotation @ignore
Feature: Uncount Linked Manual Count Annotation

@uncountManualCountPoint
Scenario: Uncount points in placed linked length run by annotation properties
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  Then the estimator uncounts one point by annotation properties
  And the estimator validates the linked manual count point group with uncounted point via the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@uncountPoints
Scenario: Uncount points in placed linked length run by shortcut key
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  Then the estimator uncounts one point by default shortcut key
  And the estimator validates the linked manual count point group with uncounted point via the Annotation Properties Side Panel

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
