@SecondaryAutoCount
Feature: Secondary Auto Count

@CreateSecondaryAutoCount
Scenario: Create secondary Auto Count with original rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with original rotation
  Then the estimator validates the returned secondary search result
