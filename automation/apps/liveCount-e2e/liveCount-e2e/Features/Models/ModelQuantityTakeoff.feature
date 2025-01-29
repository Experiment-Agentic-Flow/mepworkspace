Feature: ModelQuantityTakeoff

Takeoff Quantities Aggregation and Undo Functionality

@LcProjects
Scenario: Display of aggregated value when changing takeoff element level value
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  And And added a model to a job and navigated to the added model
  When the estimator changes the takeoff element level value for a Takeoff Quantity
  Then the aggregated value should update at the Takeoff Item level
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |

@LcProjects
Scenario: Displaying both an undo icon and an asterisk symbol (*) of aggregated value
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  And And added a model to a job and navigated to the added model
  When the estimator changes the takeoff element level value for a Takeoff Quantity
  Then the aggregated value should update at the Takeoff Item level, displaying both an undo icon and an asterisk symbol (*)
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |


@LcProjects
Scenario: Reverting changes using the undo icon
  Given the estimator for <regionIndustry> has logged in
  And Created a job within an existing project using <unitOfMeasure>
  And the estimator clicks the Add Model button on the Models page
  And And added a model to a job and navigated to the added model
  When the estimator changes the takeoff element level value for a Takeoff Quantity
  And clicks the undo icon
  Then the aggregated value should revert to the original value
Examples:
  | regionIndustry | unitOfMeasure           |
  | LcQaVenkat     | Imperial (feet, inches) |
