@NamedViews
Feature: Create Named Views

@createNamedView
Scenario: Create a named view and retrieve the view on drawing
  Given the estimator for LcSelenium has logged in
  When the estimator creates and retrieves a named view on the same drawing
  Then the estimator creates and retrieves a named view on different drawings
  And the estimator deletes the named view


