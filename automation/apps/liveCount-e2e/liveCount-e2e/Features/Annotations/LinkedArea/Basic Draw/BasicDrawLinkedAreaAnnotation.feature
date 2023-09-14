@BasicDrawLinkedAreaAnnotation
Feature: Basic Draw Linked Area Annotation

@basicLinkedAreaAnnotation
Scenario: Draw an linked area Annotation with default name and scale on default layer and style
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on default layer with default style
  And the estimator selects the annotation
  Then the estimator validates the linked area annotation drawn on default layer and style

 Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 

@basicLinkedAreaAnnotation
Scenario: Draw an linked area Annotation with default name and scale on custom layer and style
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a linked area annotation on custom layer with custom style 
  And the estimator selects the annotation
  Then the estimator validates the linked area annotation drawn on custom layer and style
  And the estimator deletes the custom style

 Examples: 
    | regionIndustry         |
    | LcSeleniumImperial     | 
    | LcSeleniumMetric       | 
