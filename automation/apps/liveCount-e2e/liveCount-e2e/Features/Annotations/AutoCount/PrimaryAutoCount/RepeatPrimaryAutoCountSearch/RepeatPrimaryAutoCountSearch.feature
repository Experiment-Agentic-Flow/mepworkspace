@RepeatPrimarySearchAutoCount @ignore
Feature: Repeat Primary Auto Count Search to new Drawing and verify results

@repeatPrimaryAutoCountSearch
Scenario: Create new Primary AutoCount search with orignal rotation and repeat to new drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page auto count drawing and sets "<unitOfMeasure>" scale
  When the estimator creates a new Primary AutoCount search with default layer, style and using original rotation with fifty percent confidence
  Then the estimator repeats the primary auto count search to new drawing
  And the estimator validates the search name and count on AutoCount Properties Side Panel for original rotation and <unitOfMeasure>

    Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
