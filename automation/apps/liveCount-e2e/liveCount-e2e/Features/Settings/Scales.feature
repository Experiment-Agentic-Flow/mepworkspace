@Scales
Feature: Scales

@LayerTemplates
Scenario: Create New Imperial Scale
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new imperial scale
  And the estimator creates a duplicate named scale
  Then the created scale is present in drawing scale dropdowns
  And the estimator deletes the created scale

  Scenario: Create New Metric Scale
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new metric scale
  Then the created scale is present in drawing scale dropdowns
  And the estimator deletes the created scale

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

  Scenario: Create Mixed Scale Metric to Imperial
  Given the estimator for LcSelenium has logged in
  When the estimator creates a metric to imperial scale
  Then the created scale is present in drawing scale dropdowns
  And the estimator deletes the created scale

  Scenario: Create Mixed Scale Imperial to Metric
  Given the estimator for LcSelenium has logged in
  When the estimator creates an imperial to metric scale
  Then the created scale is present in drawing scale dropdowns
  And the estimator deletes the created scale

    Examples: 
    | unitOfMeasure                | 
    | Metric (centimeters, meters) |

