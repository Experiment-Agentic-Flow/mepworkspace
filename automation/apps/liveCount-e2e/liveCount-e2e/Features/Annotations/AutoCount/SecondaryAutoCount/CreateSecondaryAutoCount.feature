@SecondaryAutoCount
Feature: Secondary Auto Count

@CreateDrawSecondaryAutoCount @OriginalRotation
Scenario: Create and Draw Secondary Auto Count with original rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with original rotation
  Then the estimator validates the returned secondary search result
  And the estimator validates the count of drawn secondary results
  And the estimator validates secondary search is deleted

@CreateDrawSecondaryAutoCount @NinetyDegreeRotation
Scenario: Create and Draw Secondary Auto Count with ninety degree rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with ninety degree rotation
  Then the estimator validates the returned secondary search result
  And the estimator validates the count of drawn secondary results
  And the estimator validates secondary search is deleted

 @CreateDrawSecondaryAutoCount @NinetyDegreeRotation
Scenario: Create and Draw Secondary Auto Count with custom rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with custom rotation
  Then the estimator validates the returned secondary search result
  And the estimator validates the count of drawn secondary results
  And the estimator validates secondary search is deleted
