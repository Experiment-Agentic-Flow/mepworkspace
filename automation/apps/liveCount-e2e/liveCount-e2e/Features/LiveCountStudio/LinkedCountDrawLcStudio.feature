@LCStudio
Feature: Basic Draw Linked Count Annotation

@LCStudio
Scenario: Linked Count Scenarios for LC Studio
  Given the estimator for LcSelenium has logged in
  And the tester creates a new job in LC Studio
  When the tester draws a linked five point manual count
  And the tester increases count by add to run
  And the tester splits the linked manual count
  And the tester merges the linked manual count
  And the tester uncounts a manual point
  And the tester deletes a point in the group
  And the tester links an unlinked manual count back to estimating
  Then the tester draws a multi page manual point count


        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |
