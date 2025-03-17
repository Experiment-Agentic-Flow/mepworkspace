@DownloadMeasurementSummary
Feature: Download Measurement Summary

@DownloadMeasurementSummary
Scenario: Download Measurement Summary
  Given the estimator for LcSelenium has logged in
  When the estimator downloads the measurement summary with annotations
  Then the estimator validates the measurement summary is downloaded
  And the estimator validates the excel file contents


  @InAppMeasurementSummary
  Scenario: Validate Imperial Length Quantities for In App Measurement Summary
    Given the estimator for LcSelenium has logged in

    When the estimator draws an unlinked length with item description
    Then the estimator validates the unlinked length in the measurement summary

    When the estimator performs an add to run on the unlinked length
    Then the estimator validates the length increased by add to run

    When the estimator draws a linked length with annotation description on custom layer
    Then the estimator validates linked length in the measuremement summary


    # Delete point
    # move Point, Merge, Split, adders, elevation,add point, link, rename drawing, update layer, update item / annotation description

    
  @DownloadMeasurementSummary
  Scenario: Validate  Count Quantities for In App Measurement Summary
    Given the estimator for LcSelenium has logged in

  @DownloadMeasurementSummary
  Scenario: Validate Imperial Area Quantities for In App Measurement Summary
    Given the estimator for LcSelenium has logged in







