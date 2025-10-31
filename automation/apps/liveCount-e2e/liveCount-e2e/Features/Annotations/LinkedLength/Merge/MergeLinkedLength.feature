@MergeLinkedLengthAnnotation
Feature: Merge Linked Length Annotation

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation to unlinked manual counted point
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws one segment linked length annotation and a two point unlinked manual count point group on default layer with default style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation to linked manual counted point
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws one segment linked length annotation and a two point linked manual count point group on default layer with default style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation into itself
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws one segment linked length annotation on default layer with default style
  Then the estimator merges the length annotation into itself
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 

@mergeLength @invalidMerge
Scenario: Merge placed linked length annotation into another linked length annotation
  Given the estimator for <regionIndustry> has logged in
  When the estimator draws two separate linked length runs on default layer with default style
  Then the estimator merges the two separate linked lengths
  And the estimator validates the toaster message for merged linked lengths
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
