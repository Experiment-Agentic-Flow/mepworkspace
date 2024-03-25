@MergeLinkedManualCountAnnotation @ignore
Feature: Merge Linked Manual Count Annotation

@mergeCount
Scenario: Merge existing linked manual count into existing unlinked manual count
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked manual count point group and an unlinked manual count point group on default layer with default style 
  Then the estimator merges the linked manual count point group into the unlinked manual count point group
  And the estimator validates the merged linked manual count via the Annotation Properties Side Panel

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeCount
Scenario: Merge existing unlinked manual count into existing linked manual count
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked manual count point group and an unlinked manual count point group on default layer with default style 
  Then the estimator merges the unlinked manual count into the linked manual count
  And the estimator validates the merged linked manual count via the Annotation Properties Side Panel  

       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeCount @invalidMerge
Scenario: Merge placed linked manual count annotation to unlinked length
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a two point linked manual count point group and an unlinked length run on default layer with default style 
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeCount @invalidMerge
Scenario: Merge placed linked manual count annotation to linked length
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a two point linked manual count point group and a linked length run on default layer with default style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid annotation type merge
  
       Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@mergeCount @invalidMerge
Scenario: Merge placed linked manual count annotation into itself
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a five point linked manual count annotation on default layer with default style 
  Then the estimator merges the linked manual count annotation into itself
  And the estimator validates the toaster message for linked manual count merged into itself
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

    
@mergeCount @invalidMerge
Scenario: Merge placed linked manual count annotation into another linked manual count annotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws 2 separate linked manual count point groups on default layer with default style
  Then the estimator merges the two separate annotation groups
  And the estimator validates the toaster message for invalid merge of two linked manual point groups
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |


@mergeCount @cancelMerge
Scenario: Cancel linked manual count group merge
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked manual count point group and an unlinked manual count point group on default layer with default style 
  Then the estimator launches then cancels annotation merge
  And the estimator validates the first linked manual count via the Annotation Properties Side Panel 
  And the estimator validates the second linked manual count via the Annotation Properties Side Panel 
 
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
