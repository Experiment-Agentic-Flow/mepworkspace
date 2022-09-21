@SplitLinkedLengthAnnotation
Feature: Split Linked Length Annotation

@splitLength
Scenario: Split an existing linked length run on point
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment linked length annotation on default layer with default style  
  Then the estimator splits the linked run on interior point
  And the estimator validates the unlinked length created by split on interior point via Annotation Properties Side Panel for <unitOfMeasure>
  And the estimator validates the linked length created by split on interior point via Annotation Properties Side Panel for <unitOfMeasure> 

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@splitLength
Scenario: Split an existing linked length run on segment
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment linked length annotation on default layer with default style  
  Then the estimator splits the linked run on segment
  And the estimator validates the unlinked length created by split on segment via the Annotation Properties Side Panel <unitOfMeasure>
  And the estimator validates the linked length created by split on segment via the Annotation Properties Side Panel <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore @splitLength
Scenario: Cancel the split of an existing linked length run
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws three segment linked length annotation on default layer with default style  
  Then the estimator launches split mode
  And the estimator cancels the split operation
  Then the estimator validates the unlinked length Annotation Properties Side Panel for <unitOfMeasure>  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
