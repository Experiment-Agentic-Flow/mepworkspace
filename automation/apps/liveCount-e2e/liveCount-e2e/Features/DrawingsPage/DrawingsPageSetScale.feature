@DrawingsPage
Feature: Lcc Drawings Page Set Scale

Scenario: Expand scale list and verify default scale values present 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  When the user uploads a <drawing> with <pages>
  And I expand the Scale dropdown
  Then The default list of <unitOfMeasure> scales is present

    Examples: 
    | regionIndustry   | unitOfMeasure                | drawing     | pages |
    | LcSelenium       | Imperial (feet, inches)      | SinglePage  | 1     |
    | LcSelenium       | Metric (centimeters, meters) | SinglePage  | 1     |

Scenario: Assign Single Drawing Scale by Scale Dropdown
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  When the user uploads a <drawing> with <pages>
  And I assign a drawing <scale> by the scale dropdown
  And I leave and then return to the Drawings page
  Then Assigned scale is retained for all drawings
  
    Examples: 
    | regionIndustry | unitOfMeasure                | drawing    | pages | scale      |
    | LcSelenium     | Imperial (feet, inches)      | SinglePage | 1     | 1/8" = 1'  |
    | LcSelenium     | Metric (centimeters, meters) | SinglePage | 1     | 1 : 500    |

#Scenario: Assign Single Scale To All Selected Drawings
#  Given the user for <regionIndustry> has logged in
#  And the user creates a new <unitOfMeasure> job
#  When the user uploads a <drawing> with <pages>
#  And I set scale for all drawings
#  And I leave and then return to the Drawings page
#  Then Assigned scale is retained for all drawings
#  
#    Examples: 
#    | regionIndustry   | unitOfMeasure                | drawing     | pages |
#    | LcSelenium       | Imperial (feet, inches)      | 4Page       | 4     |
#    | LcSelenium       | Metric (centimeters, meters) | 4Page       | 4     |
#
#Scenario: Set Scale for multiple selected Drawings  
#  Given the user for <regionIndustry> has logged in
#  And the user creates a new <unitOfMeasure> job
#  When the user uploads a <drawing> with <pages>
#  And I set scale for 2 selected drawings
#  And I leave and then return to the Drawings page
#  Then Assigned scale is retained for all drawings
#  And The non selected drawings have no set scale
#  
#    Examples: 
#    | regionIndustry   | unitOfMeasure                | drawing     | pages |
#    | LcSelenium       | Imperial (feet, inches)      | 4Page       | 4     |
#    | LcSelenium       | Metric (centimeters, meters) | 4Page       | 4     |
#
#Scenario: Set Scale button diabled when no drawings selected
#  Given the user for <regionIndustry> has logged in
#  And the user creates a new <unitOfMeasure> job
#  When the user uploads a <drawing> with <pages>
#  Then The set scale button is disabled
#
#      Examples: 
#    | regionIndustry   | unitOfMeasure                | drawing     | pages |
#    | LcSelenium       | Imperial (feet, inches)      | SinglePage  | 1     |
#    | LcSelenium       | Metric (centimeters, meters) | SinglePage  | 1     |
