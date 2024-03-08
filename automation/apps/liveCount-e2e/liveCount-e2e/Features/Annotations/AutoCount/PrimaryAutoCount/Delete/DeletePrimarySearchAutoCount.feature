@DeletePrimarySearchAutoCount @ignore
Feature: Delete Primary Search AutoCount

@DeleteAutoCount 
Scenario: Delete new Primary AutoCount search using original rotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page auto count drawing and sets "<unitOfMeasure>" scale
  When the estimator creates a new Primary AutoCount search with default layer, style and using original rotation with fifty percent confidence
  And the estimator deletes the Primary AutoCount search
  Then the estimator validates the green toaster for deleted auto count

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DeleteAutoCount 
Scenario: Delete new Primary AutoCount search using 90 degrees rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page auto count drawing and sets "<unitOfMeasure>" scale
  When the estimator creates a new Primary AutoCount search with default layer, style and using nine degrees rotation with seventy percent confidence
  And the estimator deletes the Primary AutoCount search
  Then the estimator validates the green toaster for deleted auto count

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@DeleteAutoCount  
Scenario: Delete new Primary AutoCount search using custom rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads a multi page auto count drawing and sets "<unitOfMeasure>" scale
  When the estimator creates a new Primary AutoCount search with default layer, style and using custom rotation with eighty percent confidence, start slider ninety, end slider one hundred twenty and slider interval thirty one degrees
  And the estimator deletes the Primary AutoCount search
  Then the estimator validates the green toaster for deleted auto count

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
