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

 @CreateDrawSecondaryAutoCount @CustomRotation
Scenario: Create and Draw Secondary Auto Count with custom rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a secondary Auto Count with custom rotation
  Then the estimator validates the returned secondary search result
  And the estimator validates the count of drawn secondary results
  And the estimator validates secondary search is deleted

  @CreateDrawPrimaryAutoCount
  Scenario: Draw secondary search results selected by review on drawing 
  Given the estimator for LcSelenium has logged in
  And the estimator deselects search secondary results via review on drawing
  Then the estimator validates the count of draw secondary results by Review On Drawing
  And the estimator deletes a point and validates secondary count on auto count side panel
