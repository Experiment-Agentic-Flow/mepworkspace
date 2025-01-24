Feature: AddModel

As an estimator, I want to add 3D models to my current job so that I can use these models during 3D quantity takeoff

@LcProjects
Scenario: Add the 3D model file from the Document Manager to the current job
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
  When the estimator clicks the Add Model button on the Models page
  And selects a model file, chooses the Item Types, Properties, Map Quantities, TOI Builder and clicks the Continue button in the Add Model dialog
  Then the toast message is displayed
  And the model is added to the Job

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Validate quantity conversions for Metric Jobs
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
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
  And Created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  When add Element test model file to a job and navigated to the added model
  And the estimator switches to the custom view
  Then the quantity should be displayed in cubic foot (ft3) for volume, square foot (ft²) for area, and foot (ft) for length in the Quantity Takeoff grid

Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
