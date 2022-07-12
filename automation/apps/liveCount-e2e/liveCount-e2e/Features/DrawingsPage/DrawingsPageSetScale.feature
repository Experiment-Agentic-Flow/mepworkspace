@DrawingsPage @Scales
Feature: Lcc Drawings Page Set Scale

Scenario: Expand scale list and verify default scale values present 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing> with <pages>
  And the estimator expands the Scale dropdown
  Then The default list of <unitOfMeasure> scales is present

    Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | pages |
    | LcSelenium       | Imperial (feet, inches)      | SinglePage  | 1     |
    | LcSelenium       | Metric (centimeters, meters) | SinglePage  | 1     |

Scenario: Assign Single Drawing Scale by Scale Dropdown
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing> with <pages>
  And the estimator assigns a drawing <scale> by the scale dropdown
  And the estimator leaves and then returns to the Drawings page
  Then Assigned <scale> is retained for drawing
  
    Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  | 
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    |

Scenario: Assign Single Scale To All Selected Drawings
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing> with <pages>
  And the estimator sets <scale> for all drawings
  And the estimator leaves and then returns to the Drawings page
  Then Assigned <scale> is retained for all drawings
  
    Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | pages | scale      |
    | LcSelenium       | Imperial (feet, inches)      | 4Page       | 4     | 1/8" = 1'  | 
    | LcSelenium       | Metric (centimeters, meters) | 4Page       | 4     | 1 : 500    |

Scenario: Set Scale button diabled when no drawings selected
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  When the estimator uploads a <drawing> with <pages>
  Then The set scale button is disabled

      Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | pages |
    | LcSelenium       | Imperial (feet, inches)      | SinglePage  | 1     |
    | LcSelenium       | Metric (centimeters, meters) | SinglePage  | 1     |
