@jobStyles
Feature: Job Styles

@jobStyles
Scenario: Create, edit and delete edit job style for a new job
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new job style
  And the estimator edit the job styles and draw an arrow
  Then the estimator validates the annotation properties edited from settings style
  And the estimator deletes the edit styles

@jobStyles
Scenario: Create and delete duplicate Job Style
  Given the estimator for LcSelenium has logged in
  When the estimator duplicates a job style
  Then the estimator validates the duplicated style
  And the estimator deletes the duplicated job style
