@LinkeViews
Feature: Linked View Create and Retrieve

@basicDrawLinkedView
Scenario: Draw a linked view on same drawing and retrieve view
  Given the estimator for LcSelenium has logged in
  When the estimator creates and accesses a linked view on the same drawing
  Then the estimator creates and accesses a linked view on a different drawing
  And the estimator renames the drawing and verifies updated link text

