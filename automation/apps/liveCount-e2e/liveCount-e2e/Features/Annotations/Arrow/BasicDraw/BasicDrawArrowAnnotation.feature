@BasicDrawArrowAnnotation 
Feature: Basic Draw Arrow Annotation

@basicArrowAnnotation
Scenario: Draw a Arrow Annotation with default name and scale on default layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a arrow annotation on default layer with default style
  And the estimator selects the arrow annotation
  Then the estimator validates the arrow annotation drawn 

@basicArrowAnnotation
Scenario: Draw a Arrow Annotation with default name and scale on custom layer and style
  Given the estimator for LcSelenium has logged in
  When the estimator draws a arrow annotation on custom layer with custom style
  And the estimator selects the arrow annotation
  Then the estimator validates the arrow annotation drawn 
  And the estimator deletes the custom style

@annotationLock @ignore
Scenario: Lock arrow annotation via the context menu
  Given the estimator for LcSelenium has logged in
  When the estimator locks the arrow annotation via the context menu
  Then the estimator validates the annotation is locked via the context menu
