@DisconnectedUnlinkedLengthAnnotation
Feature: Disconnected Unlinked Length Annotation

 @ignore @unlinkedLengthDisconnected
Scenario: Draw disconnected unlinked length annotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment unlinked length annotation on default layer with default style
  And the estimator activates disconnected takeoff when in run
  And the estimator continues the run with two disconnected segments
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure> 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |  
