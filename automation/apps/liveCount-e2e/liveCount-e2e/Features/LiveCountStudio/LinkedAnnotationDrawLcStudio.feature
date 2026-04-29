@LCStudio
Feature: Basic Draw Linked Length Annotation

@LCStudio
Scenario: Linked Length Scenarios for LC Studio
  Given the estimator for LcSelenium has logged in
  And the tester creates a new job in LC Studio
  When the tester draws a linked three segment lenth annotation
  And the tester moves a point
  And the tester perform an add to run
  And the tester inserts a point
  And the tester splits the linked length
  And the tester merges the linked length
  And the tester uncounts a point
  And the tester uncounts a segment
  When the tester draws a linked length with adders
  And the tester draws a linked length with elevation
  Then the tester draws a disconnected multi page linked length

        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |
