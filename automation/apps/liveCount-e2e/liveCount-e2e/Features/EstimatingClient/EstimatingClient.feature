@EstimatingClient @ignore
Feature: Estimating Client LiveCount Features

@EstimatingClient
Scenario: Disable Annotation Canvas
  Given the estimator for LcSelenium has logged in
  When the estimator disables the annotation canvas
  Then the estimator validates the canvas disabled messaging

@EstimatingClient
Scenario: Enable Estimating Filters
  Given the estimator for LcSelenium has logged in
  When the estimator enables estimating filters
  Then the estimator validates the estimating filters enabled messaging

@EstimatingClient
Scenario: Unlink Linked Length Annotation
  Given the estimator for LcSelenium has logged in
  When the estimator unlinks a linked length annotation
  Then the estimator validates the unlinked three segment length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
