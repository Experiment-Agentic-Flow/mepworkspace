@RepeatPrimarySearchAutoCount
Feature: Repeat Primary Auto Count Search to new Drawing and verify results

@repeatPrimaryAutoCountSearch
Scenario: Repeat Primary with Secondary Search to new drawing
  Given the estimator for LcSelenium has logged in
  When the estimator repeats a primary and secondary search to a new drawing
  Then the estimator validates the primary and secondary names and counts on the repeat to drawing

@repeatPrimaryAutoCountSearch
Scenario: Repeat primary search to multiple drawings and workspaces
  Given the estimator for LcSelenium has logged in
  When the estimator repeats a primary search to multiple drawings and workspaces
  Then the estimator validates the search names and counts on the repeat to drawings

@repeatPrimaryAutoCountSearch
Scenario: Repeat multiple primary searches to new drawing
Given the estimator for LcSelenium has logged in
When the estimator repeats multiple primary searches to a new drawing
Then the estimator validates the search names and counts on each repeated to drawing



