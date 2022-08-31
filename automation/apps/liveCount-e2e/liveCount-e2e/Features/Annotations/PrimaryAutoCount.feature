@PrimarySearchAutoCount
Feature: New Primary AutoCount search create and delete

@basicPrimarySearchAutoCountOriginalRotationFiftyDegreesConfidence
Scenario: Create new Primary AutoCount search with default layer, style and using original rotation with fifty degrees confidence
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with default layer, style and using original rotation with fifty degrees confidence
  Then the estimator validates the search AutoCount Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with default layer, style and using nine degrees rotation with fifty degrees confidence
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with default layer, style and using nine degrees rotation with fifty degrees confidence
  Then the estimator validates the search AutoCount Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with default layer, style and using custom rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with default layer and style
  Then the estimator validates the search AutoCount Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with custom layer, style and using original rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with custom layer and style
  Then the estimator validates the search AutoCount Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with custom layer, style and using 90 degrees rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with custom layer and style
  Then the estimator validates the search name and count

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with custom layer, style and using custom rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with custom layer and style
  Then the estimator validates the search AutoCount Properties Side Panel for <unitOfMeasure>

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Prepare to create new Primary AutoCount search 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator clicks new search button
  Then the estimator validates the snackbar graphical area

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Initiate new Primary AutoCount search 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search with default layer and style
  Then the estimator validates the green toaster Auto Count initiated 
   
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using original rotation 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search and draw result
  And the estimator deletes new Primary AutoCount search
  Then the estimator validates the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using 90 degrees rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search and draw result
  And the estimator deletes new Primary AutoCount search
  Then the estimator validates the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using custom rotation
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a new <unitOfMeasure> job
  And the estimator uploads the drawing and set <unitOfMeasure> scale
  When the estimator creates a new Primary AutoCount search and draw result
  And the estimator deletes new Primary AutoCount search
  Then the estimator validates the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
