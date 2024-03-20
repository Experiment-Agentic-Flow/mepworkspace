@DownloadMeasurementSummary @ignore
Feature: Download Measurement Summary

@DownloadMeasurementSummary
Scenario: Download Measurement Summary
  Given the estimator for LcSelenium has logged in
  When the estimator downloads the measurement summary with linked length annotation
  Then the estimator validates download measurement summary toaster message

