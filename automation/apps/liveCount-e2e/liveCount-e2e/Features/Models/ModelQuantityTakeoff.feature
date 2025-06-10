@ignore
Feature: ModelQuantityTakeoff

Takeoff Quantities Aggregation and Undo Functionality

@LcProjects
Scenario: Display of aggregated value when changing takeoff element level value
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  And added a model to a job and navigated to the added model
  When the estimator changes the takeoff element level value for a Takeoff Quantity
  Then the aggregated value should update at the Takeoff Item level
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Displaying both an undo icon and an asterisk symbol (*) of aggregated value
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  And added a model to a job and navigated to the added model
  When the estimator changes the takeoff element level value for a Takeoff Quantity
  Then the aggregated value should update at the Takeoff Item level, displaying both an undo icon and an asterisk symbol (*)
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


@LcProjects
Scenario: Reverting changes using the undo icon
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  And added a model to a job and navigated to the added model
  When the estimator changes the takeoff element level value for a Takeoff Quantity
  And clicks the undo icon
  Then the aggregated value should revert to the original value
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


@LcProjects
Scenario: Validate quantity conversions for Metric Jobs
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the quantity should be displayed in meters (m) for length, square meters (m²) for area, and cubic meters (m³) for volume in the Quantity Takeoff grid

Examples:
  | regionIndustry | unitOfMeasure                |
  | LcQaVenkat     | Metric (centimeters, meters) |

@LcProjects
Scenario: Validate quantity conversions for Imperial Jobs
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the quantity should be displayed in cubic foot (ft³) for volume, square foot (ft²) for area, and foot (ft) for length in the Quantity Takeoff grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Validate quantity value conversions for Metric Jobs from Millimeters to Meters
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the millimeter values are converted to meters in the grid

Examples:
  | regionIndustry | unitOfMeasure                |
  | LcQaVenkat     | Metric (centimeters, meters) |

@LcProjects
Scenario: Validate quantity value conversions for Metric Jobs from square meters should not be converted to any other unit
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the square meters values are not converted to any other unit

Examples:
  | regionIndustry | unitOfMeasure                |
  | LcQaVenkat     | Metric (centimeters, meters) |

@LcProjects
Scenario: Validate quantity value conversions for Metric Jobs from cubic meters should not be converted to any other unit
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the cubic meters values are not converted to any other unit

Examples:
  | regionIndustry | unitOfMeasure                |
  | LcQaVenkat     | Metric (centimeters, meters) |

@LcProjects
Scenario: Validate quantity value conversions for Imperial Jobs from Millimeters to Foot
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the millimeter values are converted to Foot in the grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Validate quantity value conversions for Imperial Jobs from Square meter to square Foot
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the Square meter values are converted to square Foot in the grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Validate quantity value conversions for Imperial Jobs from Cubic meter to Cubic Foot
  Given the estimator for <regionIndustry> has logged in
  And the estimator created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the cubic meter values are converted to cubic Foot in the grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
