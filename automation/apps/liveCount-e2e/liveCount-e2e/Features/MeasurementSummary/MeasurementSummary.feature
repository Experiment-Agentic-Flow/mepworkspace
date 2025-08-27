@DownloadMeasurementSummary
Feature: Download Measurement Summary

@DownloadMeasurementSummary
Scenario: Download Measurement Summary
  Given the estimator for LcSelenium has logged in
  When the estimator downloads the measurement summary with annotations
  Then the estimator validates the measurement summary is downloaded
  And the estimator validates the excel file contents
  And the estimator finds item in measurement summary
  And the estimator finds annotation on drawing


  @InAppMeasurementSummary
  Scenario: Validate Length Quantities for In App Measurement Summary
    Given the estimator for LcSelenium has logged in

    When the estimator draws an unlinked length with item description
    Then the estimator validates the unlinked length in the measurement summary

    When the estimator performs an add to run on the unlinked length
    Then the estimator validates the quantities increased by add to run

    When the estimator moves a point in the unlinked length run
    Then the estimator validates the quantities of the run with moved point

    When the estimator draws an unlinked with adders
    Then the estimator validates the quantities of the run with adders

    When the estimator draws an unlinked with elevation
    Then the estimator validates the quantities of the run with elevation

    When the estimator inserts a point in the unlinked length run
    Then the estimator validates the quantities of the run with added point

    When the estimator deletes a point in the unlinked length run
    Then the estimator validates the quantities of the run with deleted point

    When the estimator updates the annotation description for the unlinked length
    Then the estimator validates the updated annotation description for the unlinked length

    When the estimator draws a linked length with item description on custom layer
    Then the estimator validates linked length in the measuremement summary

    When the estimator updates the layer for the linked length
    Then the estimator validates linked length layer in the measuremement summary

    When the estimator updates the drawing name
    Then the estimator validates drawing name in the measuremement summary

    When the estimator splits the linked length
    Then the estimator validates the linked and unlinked runs

    When the estimator merges a linked and linked run
    Then the estimator validates the quantities of the merged run

    When the estimator links an unlinked annotation
    Then the estimator validates the link status of the length run

    When the estimator updates the scale on canvas
    Then the estimator validates the updated quantities in the measurement summary

    When the estimator draws an unlinked length annotation in a rectangular workspace
    Then the estimator validates the workspace name in the mesaurement summary for the unlinked length

    Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
    | Metric (centimeters, meters) |


  @InAppMeasurementSummary
  Scenario: Validate Area Quantities for In App Measurement Summary
    Given the estimator for LcSelenium has logged in

    When the estimator draws an unlinked area with annotation description
    Then the estimator validates the unlinked area in the measurement summary

    When the estimator updates the annotation description for the unlinked area
    Then the estimator validates the updated annotation description for the unlinked area

    When the estimator resizes the unlinked area
    Then the estimator validates the quantities of resized unlinked area

    When the estimator draws a linked area with item description on custom layer
    Then the estimator validates linked area in the measuremement summary

    When the estimator updates the layer for the linked area
    Then the estimator validates linked area layer in the measuremement summary

    When the estimator updates the drawing name
    Then the estimator validates drawing name in the measuremement summary

    When the estimator links an unlinked area annotation
    Then the estimator validates the link status of the area run

    When the estimator updates the scale on canvas
    Then the estimator validates the updated area quantities in the measurement summary

    When the estimator draws an unlinked area annotation in a polygon workspace
    Then the estimator validates the workspace name in the mesaurement summary for the unlinked area

        Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |
    | Metric (centimeters, meters) |

      @InAppMeasurementSummary
  Scenario: Validate Manual Count Quantities for In App Measurement Summary
    Given the estimator for LcSelenium has logged in

    When the estimator draws an unlinked manual count with annotation description
    Then the estimator validates the unlinked manual count in the measurement summary

    When the estimator performs an add to run on the unlinked manual count
    Then the estimator validates the manual count quantities increased by add to run

    When the estimator deletes a point in the unlinked point group
    Then the estimator validates the quantities of the group with deleted point

    When the estimator updates the annotation description for the unlinked point group
    Then the estimator validates the updated annotation description for the unlinked point group

    When the estimator draws a linked point group with item description on custom layer
    Then the estimator validates linked point group in the measuremement summary

    When the estimator updates the layer for the linked point group
    Then the estimator validates linked point group layer in the measuremement summary

    When the estimator updates the drawing name
    Then the estimator validates drawing name in the measuremement summary

    When the estimator splits the point group
    Then the estimator validates the linked and unlinked groups

    When the estimator merges a linked and unlinked linked point group
    Then the estimator validates the quantities of the merged groups

    When the estimator links an unlinked point group
    Then the estimator validates the link status of the point group

    When the estimator draws an unlinked count annotation in a rectangular workspace
    Then the estimator validates the workspace name in the mesaurement summary for the unlinked count

            Examples: 
    | unitOfMeasure                | 
    | Imperial (feet, inches)      |


