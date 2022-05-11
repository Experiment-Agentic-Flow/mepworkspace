Feature: Continue With Drawing
    User can continue with drawing

Scenario: Create estimate with drawing
Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project 
When user clicks on Continue with drawing button
Then upload drawing page is displayed

   Examples:
        | regionIndustry |
        | CAElec         |
        | CAMech         |
        | CHElec         |
        | CHMech         |
        | UKElec         |
        | UKMech         |
        | USElec         |
        | USMech         |
