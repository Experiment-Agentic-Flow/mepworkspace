@companyStyles
Feature: Company Styles

@companyStyles
Scenario: Create, edit, imports and delete edit company style for a new job
  Given the estimator for LcSelenium has logged in
  When the estimator creates a new company style
  And the estimator edit the company style, imports a company style into the job styles and draw an arrow
  Then the estimator validates the annotation properties edited from settings style
  And the estimator deletes the edit company style and job style

@companyStyles
Scenario: Create and delete duplicate Company Style
  Given the estimator for LcSelenium has logged in
  When the estimator duplicates a company style
  Then the estimator validates the duplicated style
  And the estimator deletes the duplicated company style



