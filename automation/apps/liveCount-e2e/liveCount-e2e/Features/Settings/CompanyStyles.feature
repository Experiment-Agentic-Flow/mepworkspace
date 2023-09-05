@companyStyles
Feature: Company Styles

@companyStyles
Scenario: Create New company style for a new job
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a new company style
  Then the estimator validates the created company style
  And the estimator deletes the custom company style

       Examples: 
    | regionIndustry   |
    | LcSelenium       |
    | LcSeleniumMetric |

@tagpending
Scenario: Duplicate Company Style
  Given the estimator for <regionIndustry> has logged in
  When the estimator imports a company style into the job styles
  Then the estimator validates job style imported from company 
  # And the estimator deletes the custom company style and job style

       Examples: 
    | regionIndustry   |
    | LcSelenium       |
    | LcSeleniumMetric |

@tagpending
Scenario: Import Company Style into Job Styles
  Given the estimator for <regionIndustry> has logged in
  When the estimator imports a company style into the job styles
  Then the estimator validates job style imported from company 
  # And the estimator deletes the custom company style and job style

       Examples: 
    | regionIndustry   |
    | LcSelenium       |
    | LcSeleniumMetric |


