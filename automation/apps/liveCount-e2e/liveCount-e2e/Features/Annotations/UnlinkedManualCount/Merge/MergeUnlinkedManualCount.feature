@MergeUnlinkedManualCountAnnotation @ignore
Feature: Merge Unlinked Manual Count Annotation

@mergeManualCount 
Scenario: Merge placed unlinked manual count annotations
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked manual count groups on default layer with default style 
  Then the estimator merges the two separate unlinked manual count annotation groups
  And the estimator validates the merged unlinked manual count point group via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeManualCount @invalidMerge
Scenario: Merge placed unlinked manual count annotation to unlinked length annotation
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

@mergeManualCount @invalidMerge
Scenario: Merge placed unlinked manual count annotation into itself
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point unlinked manual count annotation on default layer with default style
  Then the estimator merges the unlinked count annotation into itself
  And the estimator validates the toaster message for unlinked count merged into itself
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeManualCount @cancelMerge
Scenario: Cancel Unlinked manual count point group merge
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws two separate unlinked manual count groups on default layer with default style 
  Then the estimator launches then cancels annotation merge
  And the estimator validates the first unlinked manual count point group via the Annotation Properties Side Panel  
  And the estimator validates the second unlinked manual count point group via the Annotation Properties Side Panel
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
