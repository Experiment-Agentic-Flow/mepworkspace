Feature: Continue Without Drawing
    User can continue without drawing

Scenario: Create estimate without drawing
Given the user for <regionIndustry> has logged in
  And the user has created an estimate in a project 
When the user selects an option to continue without drawing
Then the fullscreen takeoff page is displayed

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
