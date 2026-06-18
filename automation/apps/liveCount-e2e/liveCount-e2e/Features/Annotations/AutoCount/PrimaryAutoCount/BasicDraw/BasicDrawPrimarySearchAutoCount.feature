@BasicDrawPrimarySearchAutoCount 
Feature: Primary Search AutoCount create and draw 

@CreateDrawPrimaryAutoCount @OriginalRotation
Scenario: Create and Draw primary Auto Count with original rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a primary Auto Count with original rotation
  Then the estimator validates the returned primary search result count
  And the estimator validates the count of drawn results
  And the estimator validates search is deleted

@CreateDrawPrimaryAutoCount @NinetyDegreeRotation
Scenario: Create and Draw primary Auto Count with ninety degree rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a primary Auto Count with ninety degree rotation
  Then the estimator validates the returned primary search result count
  And the estimator validates the count of drawn results
  And the estimator validates search is deleted

 @CreateDrawPrimaryAutoCount @NinetyDegreeRotation
Scenario: Create and Draw primary Auto Count with custom rotation 
  Given the estimator for LcSelenium has logged in
  When the estimator creates a primary Auto Count with custom rotation
  Then the estimator validates the returned primary search result count
  And the estimator validates the count of drawn results
  And the estimator validates search is deleted

 @CreateDrawPrimaryAutoCount @Workspace
  Scenario: Create and Draw primary Auto Count in a Rectangular Workspace
  Given the estimator for LcSelenium has logged in
  When the estimator creates a primary Auto Count with original rotation in a rectangular workspace
  Then the estimator validates the returned primary search result count
  And the estimator filters results confidence and validates drawn results

  @CreateDrawPrimaryAutoCount @Workspace
  Scenario: Create and Draw primary Auto Count in a Polygon Workspace
  Given the estimator for LcSelenium has logged in
  When the estimator creates a primary Auto Count with original rotation in a polygon workspace
  Then the estimator validates the returned primary search result count
  And the estimator filters results confidence and validates drawn results

  @CreateDrawPrimaryAutoCount @EditSearch @ignore
  Scenario: Re-Run Existing Primary Search with new parameters
  Given the estimator for LcSelenium has logged in
  When the estimator re-runs the existing primary search with original rotation with new parameters
  Then the estimator validates the returned primary search result count

   @CreateDrawPrimaryAutoCount @EditSearch
  Scenario: Redefine Search Area for primary search
  Given the estimator for LcSelenium has logged in
  When the estimator redefines the search area for primary auto count with ninety degree rotation
  Then the estimator validates the returned primary search result count

  @CreateDrawPrimaryAutoCount @ReviewOnDrawing
  Scenario: Review Primary Search Results on Drawing and add missing results
  Given the estimator for LcSelenium has logged in
  When the estimator deselects search results via review on drawing
  And the estimator adds missing results via review on drawing
  Then the estimator validates the count of draw results by Review On Drawing
  And the estimator deletes a point and validates count on auto count side panel

  @CreateDrawPrimaryAutoCount @ReviewOnDrawing @ImageComparison
  Scenario: Existing Annotations are not displayed when in Review on Drawing Mode
  Given the estimator for LcSelenium has logged in
  When the estimator creates a primary Auto Count with original rotation
  Then the estimator visually verifies that existing annotations are not displayed when in Review on Drawing Mode
  And the estimator visually verifies the review on drawing annotations

  
