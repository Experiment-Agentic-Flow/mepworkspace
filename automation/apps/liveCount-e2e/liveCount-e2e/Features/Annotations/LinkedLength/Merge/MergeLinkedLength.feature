@MergeLinkedLengthAnnotation
Feature: Merge Linked Length Annotation

@mergeLength 
Scenario: Merge existing linked length into existing unlinked length
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked run and an unlinked run on default layer with default style 
  Then the estimator merges the linked length into the unlinked length
  And the estimator validates the merged linked length Annotation Properties Side Panel  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength 
Scenario: Merge existing unlinked length into existing linked length
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked run and an unlinked run on default layer with default style 
  Then the estimator merges the unlinked length into the linked length
  And the estimator validates the merged linked length Annotation Properties Side Panel   

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation to unlinked manual counted point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment linked length annotation and a two point unlinked manual count point group on default layer with default style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation to linked manual counted point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment linked length annotation and a two point linked manual count point group on default layer with default style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation into itself
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment linked length annotation on default layer with default style
  Then the estimator merges the length annotation into itself
  And the estimator validates the toaster message for linked length merged into itself
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation into another linked length annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate linked length runs on default layer with default style
  Then the estimator merges the two separate linked lengths
  And the estimator validates the toaster message for merged linked lengths
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @cancelMerge
Scenario: Cancel linked length run merge
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked run and an unlinked run on default layer with default style
  Then the estimator launches then cancels annotation merge
  And the estimator validates the unlinked length via the Annotation Properties Side Panel 
  And the estimator validates the linked length via the Annotation Properties Side Panel 
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
