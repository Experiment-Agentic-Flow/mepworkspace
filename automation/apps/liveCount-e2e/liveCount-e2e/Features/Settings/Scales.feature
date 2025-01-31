@Scales
Feature: Scales

@LayerTemplates
Scenario: Create New Imperial Scale
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new imperial scale
  Then the new imperial scale is present in drawing scale dropdowns
  And the estimator deletes the imperial scale

  Scenario: Create New Metric Scale
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new metric scale
  Then the new metric scale is present in drawing scale dropdowns
  And the estimator deletes the metric scale

  Scenario: Create Mixed Scale Metric to Imperial
  Given the estimator for LcSelenium has logged in
  When the estimator creates a metric to imperial scale
  Then the new metric to imperial scale is present in drawing scale dropdowns
  And the estimator deletes the metric to imperial scale

  Scenario: Create Mixed Scale Imperial to Metric
  Given the estimator for LcSelenium has logged in
  When the estimator creates an imperial to metric scale
  Then the new imperial to metric scale is present in drawing scale dropdowns
  And the estimator deletes the imperial to metric scale

