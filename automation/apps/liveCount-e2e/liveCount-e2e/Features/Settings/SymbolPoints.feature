@Symbolpoints 
Feature: Default and Company Symbol Points

@SymbolPoints
Scenario: Validate Custom Symbol Point Created and Default Symbol Points
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new company symbol point
  Then the estimator validates the created company symbol point
  And the estimator deletes the company symbol point
  And the estimator validates a sample of the default symbol points

