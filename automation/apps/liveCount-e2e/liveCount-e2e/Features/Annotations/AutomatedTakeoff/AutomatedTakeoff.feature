@AutomatedTakeoff
Feature: Automated Takeoff

@AutomatedTakeoff
Scenario: Validate Automated Takeoff Side Panel Results 
  Given the estimator for LcSelenium has logged in
  When the estimator runs an automated takeoff search and verifies the results on the side panel
  And the estimator adds missed symbols to the automated takeoff search
  Then the estimator performs a secondary search of the automated takeoff
  And the estimator draws the primary automated takeoff search results then verifies count

@AutomatedTakeoffScanSchedules
Scenario: Validate Automated Takeoff Scan Schedules Side Panel Results 
  Given the estimator for LcSelenium has logged in
  When the estimator runs an automated takeoff scan schedules and verifies the results on the side panel
  And the estimator adds missed symbols for the first result to the automated takeoff scan schedules
  Then the estimator performs a secondary search of the automated takeoff scan schedules
  And the estimator draws the primary automated takeoff search scan schedules results then verifies count 
