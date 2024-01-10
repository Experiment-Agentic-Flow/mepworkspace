@BasicDrawLinkedAreaAnnotation
Feature: Basic Draw Linked Area Annotation

@basicLinkedAreaAnnotation
Scenario: Draw an linked area Annotation with default name and scale on default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the linked area annotation drawn on default layer and style

 Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@basicLinkedAreaAnnotation
Scenario: Draw an linked area Annotation with default name and scale on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the linked area annotation drawn on custom layer and style
  And the estimator deletes the custom style

 Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      | 
    | Metric (centimeters, meters) |

@annotationLock
Scenario: Lock linked area annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the linked area annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
