@DownloadMeasurementSummary
Feature: Download Measurement Summary

@DownloadMeasurementSummary
Scenario: Download Measurement Summary
  Given the estimator for LcSelenium has logged in
  When the estimator downloads the measurement summary with annotations
  Then the estimator validates the measurement summary is downloaded
  And the estimator validates the excel file contents

