@DrawingsPage @Scales
Feature: Lcc Drawings Page Set Scale

Scenario: Expand scale list and verify default scale values present 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads single page drawing
  Then The default list of <unitOfMeasure> scales is present

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

Scenario: Assign Single Drawing Scale by Scale Dropdown

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator leaves and then returns to the Drawings page
  Then Scale assigned to single drawing for <unitOfMeasure> is retained

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

Scenario: Assign Single Scale To All Selected Drawings
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads multiple page drawing
  And the estimator sets scale for all drawings for <unitOfMeasure>
  And the estimator leaves and then returns to the Drawings page
  Then Scale assigned to multiple drawings is retained for <unitOfMeasure>
  
    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) | 

@ignore
Scenario: Set Scale button diabled when no drawings selected
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads single page drawing
  Then The set scale button is disabled

      Examples: 
    | regionIndustry   | unitOfMeasure                | 
    | LcSelenium       | Imperial (feet, inches)      |
    | LcSelenium       | Metric (centimeters, meters) | 
