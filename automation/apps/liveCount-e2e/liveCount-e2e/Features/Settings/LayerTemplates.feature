@LayerTemplates
Feature: Layer Templates

@LayerTemplates
Scenario: Create Layer Template
  Given the estimator for LcSelenium has logged in
  And the estimator verifies default layer templates are present
  When the estimator creates a new layer template
  Then the estimator validates the created layer template
  And the estimator deletes the created layer template

@LayerTemplates
Scenario: Edit Layer Template
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new layer template
  And the estimator edits the existing layer template
  Then the estimator validates the edited layer template
  And the estimator deletes the updated layer template

@LayerTemplates
Scenario: Delete Layer Template
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new layer template
  And the estimator deletes existing layer template
  Then the estimator validates the list of layer templates

@LayerTemplates
Scenario: Import Layer Template to the canvas
  Given the estimator for LcSelenium has logged in
  When the estimator imports a layer template to the canvas
  Then the estimator validates the imported layer template
  And the estimator deletes the imported layer template
  
  Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |
