@MoveDimensionAnnotation
Feature: Move Dimension Annotation

@moveDimension
Scenario: Move placed dimension annotation with default style and layer by point
  Given the estimator for <regionIndustry> has logged in
  When the estimator upload a single page drawing and draws a dimension annotation on default layer with default style
  And the estimator moves the dimension annotation to a new location by its <point>
  Then the estimator validates the dimension drawn on default layer and style via the Annotation Properties Side Panel for <point>

      Examples: 
    | regionIndustry        | point |
    | LcSeleniumImperial    | start |
    | LcSeleniumImperial    | end   |
    | LcSeleniumMetric      | start |
    | LcSeleniumMetric      | end   |

@moveDimension
Scenario: Move placed dimension annotation with custom style and custom layer by point
  Given the estimator for <regionIndustry> has logged in
  When the estimator uploads a multiple page drawing and draws a dimension annotation on custom layer with default style 
  And the estimator moves the dimension annotation to a new location by its <point>
  Then the estimator validates the dimension drawn on custom layer and style via Annotation Properties Side Panel for <point>
  And the estimator deletes the custom style

      Examples: 
    | regionIndustry        | point |
    | LcSeleniumImperial    | start |
    | LcSeleniumImperial    | end   |
    | LcSeleniumMetric      | start |
    | LcSeleniumMetric      | end   |
