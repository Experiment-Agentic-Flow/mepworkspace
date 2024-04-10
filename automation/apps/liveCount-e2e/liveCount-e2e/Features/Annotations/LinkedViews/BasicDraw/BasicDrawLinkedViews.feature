@LinkeViews @ignore
Feature: Linked View Create and Retrieve

@basicDrawLinkedView
Scenario: Draw a linked view on same drawing and retrieve view
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator draws a linked view on same drawing
  And the estimator retrieves the linked view on same drawing
  Then the estimator validates the context menu is shown for linked view at retirieved location
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@basicDrawLinkedView
Scenario: Draw a linked view on different drawings and retrieve view
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page drawing and sets <unitOfMeasure> scale
  When the estimator draws a linked view across two drawings
  And the estimator retrieves the linked view on drawing one
  Then the estimator validates the context menu is shown for linked view at retirieved location
        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
