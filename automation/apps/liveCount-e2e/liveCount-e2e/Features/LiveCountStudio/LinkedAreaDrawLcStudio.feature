@LCStudio
Feature: Basic Draw Linked Area Annotation

@LCStudio
Scenario: Linked Area Scenarios for LC Studio
  Given the estimator for LcSelenium has logged in
  And the tester creates a new job in LC Studio
  When the tester draws a linked area annotation
  And the tester resizes the linked area annotation
  Then the tester links an unlinked area back to estimating

        Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      |
