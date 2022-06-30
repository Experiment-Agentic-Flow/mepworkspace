@PrimaryAutoCount
Feature: New Primary AutoCount search create and delete

@ignore 
Scenario: Create new Primary AutoCount search with default layer, style and using original rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with default layer and style
  And I draw result
  Then I validate the search name and count 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with default layer, style and using 90 degrees rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with default layer and style
  And I draw result
  Then I validate the search name and count 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with default layer, style and using custom rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with default layer and style
  And I draw result
  Then I validate the search name and count 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with custom layer, style and using original rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with custom layer and style
  And I draw result
  Then I validate the search name and count 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with custom layer, style and using 90 degrees rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with custom layer and style
  And I draw result
  Then I validate the search name and count 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Create new Primary AutoCount search with custom layer, style and using custom rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with custom layer and style
  And I draw result
  Then I validate the search name and count 

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Prepare to create new Primary AutoCount search 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I click new search button
  Then I validate the snackbar graphical area

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Initiate new Primary AutoCount search 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search with default layer and style
  Then I validate the green toaster Auto Count initiated 
   
      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using original rotation 
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search and draw result
  And I delete new Primary AutoCount search
  Then I validate the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using 90 degrees rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search and draw result
  And I delete new Primary AutoCount search
  Then I validate the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |

@ignore 
Scenario: Delete new Primary AutoCount search using custom rotation
  Given the user for <regionIndustry> has logged in
  And the user creates a new <unitOfMeasure> job
  And I upload the drawing and set <unitOfMeasure> scale
  When I create new Primary AutoCount search and draw result
  And I delete new Primary AutoCount search
  Then I validate the green toaster Auto Count search successful delete

      Examples: 
    | regionIndustry | unitOfMeasure                | 
    | LcSelenium     | Imperial (feet, inches)      | 
    | LcSelenium     | Metric (centimeters, meters) |
