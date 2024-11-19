@MergeUnlinkedLengthAnnotation
Feature: Merge Unlinked Length Annotation

@mergeLength 
Scenario: Merge placed unlinked length annotations
  Given the estimator for <regionIndustry> has logged in
  #And the estimator creates a new <unitOfMeasure> job
  #And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked length runs on default layer with default style 
  Then the estimator merges the two separate unlinked length annotation groups
  And the estimator validates the merged unlinked length Annotation Properties Side Panel 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed unlinked length annotation to unlinked manual counted point
  Given the estimator for <regionIndustry> has logged in
  #And the estimator creates a new <unitOfMeasure> job
  #And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation and a two point unlinked manual count point group on default layer and style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed unlinked length annotation into itself
  Given the estimator for <regionIndustry> has logged in
  #And the estimator creates a new <unitOfMeasure> job
  #And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style
  Then the estimator merges the length annotation into itself
  And the estimator validates the toaster message
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @cancelMerge
Scenario: Cancel Unlinked length run merge
  Given the estimator for <regionIndustry> has logged in
  #And the estimator creates a new <unitOfMeasure> job
  #And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked length runs on default layer with default style 
  Then the estimator launches then cancels annotation merge
  And the estimator validates the first unlinked length via the Annotation Properties Side Panel 
  And the estimator validates the second unlinked length via the Annotation Properties Side Panel 
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
