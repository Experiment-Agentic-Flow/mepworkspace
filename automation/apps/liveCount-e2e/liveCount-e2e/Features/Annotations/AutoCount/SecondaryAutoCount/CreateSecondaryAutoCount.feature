@SecondaryAutoCount @ignore
Feature: Secondary Auto Count

@CreateSecondaryAutoCount
Scenario: Create secondary Auto Count with original rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with original rotation
  Then the estimator validates the returned secondary search result for original rotation

@CreateSecondaryAutoCount
Scenario: Create secondary Auto Count with 90 degree rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with ninety degree rotation
  Then the estimator validates the returned secondary search result for ninety degree rotation

  @CreateSecondaryAutoCount
Scenario: Create secondary Auto Count with custom rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with custom rotation
  Then the estimator validates the returned secondary search result for custom rotation
