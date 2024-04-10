@MergeUnlinkedLengthAnnotation @ignore
Feature: Merge Unlinked Length Annotation

@mergeLength 
Scenario: Merge placed unlinked length annotations
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked length runs on default layer with default style 
  Then the estimator merges the two separate unlinked length annotation groups
  And the estimator validates the merged unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

 @mergeLength @invalidMerge
Scenario: Merge placed unlinked length annotation to unlinked manual counted point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style
  And the estimator draws an unlinked manual counted point to merge
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for merged annotations of differing type
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeLength @invalidMerge
Scenario: Merge placed unlinked length annotation into itself
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws one segment unlinked length annotation on default layer with default style
  Then the estimator merges the length annotation into itself
  And the estimator validates the toaster message
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeLength @cancelMerge
Scenario: Cancel Unlinked lenth run merge
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked length runs on default layer with default style 
  Then the estimator launches then cancels annotation merge
  And the estimator validates the first unlinked length via the Annotation Properties Side Panel for <unitOfMeasure>  
  And the estimator validates the second unlinked length via the Annotation Properties Side Panel for <unitOfMeasure>  
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
