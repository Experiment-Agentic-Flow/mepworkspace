@BasicDrawLinkedAreaAnnotation 
Feature: Basic Draw Linked Area Annotation

@basicLinkedAreaAnnotation
Scenario: Draw an linked area Annotation with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked area annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the linked area annotation drawn

 Examples: 
   | regionIndustry | unitOfMeasure                | 
   | LcSelenium     | Imperial (feet, inches)      | 
  #| LcSelenium     | Metric (centimeters, meters) |

@basicLinkedAreaAnnotation
Scenario: Draw an linked area Annotation with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked area annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the linked area annotation drawn
  And the estimator deletes the custom style

 Examples: 
   | regionIndustry | unitOfMeasure                | 
  #| LcSelenium     | Imperial (feet, inches)      | 
   | LcSelenium     | Metric (centimeters, meters) |

@annotationLock @ignore
Scenario: Lock linked area annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the linked area annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
