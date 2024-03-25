@AutomatedTakeoff  @ignore
Feature: Automated Takeoff

@AutomatedTakeoff
Scenario: Validate Automated Takeoff Side Panel Results 
  Given the estimator for LcSelenium has logged in
  When the estimator views auto count side panel 
  Then the estimator validates the returned automated takeoff search results
