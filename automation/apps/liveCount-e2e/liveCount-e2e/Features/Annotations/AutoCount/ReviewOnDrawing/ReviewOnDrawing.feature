@ReviewOnDrawing @ignore
Feature: Review on Drawing

Scenario: Auto Count review panel 
  Given the estimator for LcSelenium has logged in
  When the estimator launches review on drawing for a primary auto count search
  Then the estimator validates auto count search result name from review panel

Scenario: Deselect primary search results and verify results dialog
  Given the estimator for LcSelenium has logged in
  When the estimator launches review on drawing for a primary auto count search
  And the estimator selects search results on the canvas
  Then the estimator validates the count of deselected search results

Scenario: Draw Selected primary search results and verify count of annotations
  Given the estimator for LcSelenium has logged in
  When the estimator launches review on drawing for a primary auto count search
  And the estimator selects search results on the canvas
  Then the estimator validates the selected search results drawn on the canvas


