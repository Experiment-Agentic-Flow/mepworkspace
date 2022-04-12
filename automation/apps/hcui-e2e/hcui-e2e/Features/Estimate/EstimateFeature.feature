@smoke @ignore
Feature: EstimateFeature

Scenario: Create Estimate
	Given Estimator created a project
	When Estimator click create estimate,enter valid data and click on create button
	Then Estimate is created and takeoff options page is shown
  And Estimate details are displayed in estimates overview page grid
  Examples:
  | Name          | Estimate ID  | Status | Submit By Date | Content Language     | Labor Units      | Measurement Units      |
  | EstimateName  | Estimate1234 | Draft  | 08/08/2022     | German (Switzerland) | Trimble Labor    | Imperial (feet,inches) |

Scenario: Cancel Create Estimate
	Given Estimator created a project
	When Estimator click create estimate,enter valid data and click on cancel button
	Then Estimate is not created and remains in estimates overview page
  Examples:
  | Name          | Estimate ID  | Status | Submit By Date | Content Language     | Labor Units      | Measurement Units      |
  | EstimateName  | Estimate1234 | Draft  | 08/08/2022     | German (Switzerland) | Trimble Labor    | Imperial (feet,inches) |

Scenario: Open Estimate
  Given Estimator created a project
  And Estimator created an estimate
  When Estimator double click on the estimate in the grid
  Then Estimate is opened and audit trail page grid is displayed
  Examples:
  | Name          |
  | EstimateName  |

Scenario: Edit Estimate
  Given Estimator created a project
  And Estimator created an estimate
  When Estimator click on the estimate in the grid and click on edit icon
  Then Update data in the fields and click on save button
  And Updated estimate details are displayed in estimate overview page grid

Scenario: Cancel Edit Estimate
  Given Estimator created a project
  And Estimator created an estimate
  When Estimator click on the estimate in the grid and click on edit icon
  And Update data in the fields and click on cancel button
  Then Updated estimate details are not displayed in estimate overview page grid

Scenario: Delete Estimate
  Given Estimator created a project
  And Estimator created an estimate
  When Estimator click on the estimate in the grid and click on delete icon
  And Click Yes,Delete button in the prompt
  Then Estimate is deleted and estimate details are not displayed in estimate overview page grid

Scenario: Cancel Delete Estimate
  Given Estimator created a project
  And Estimator created an estimate
  When Estimator click on the estimate in the grid and click on delete icon
  And Click Cancel,Delete button in the prompt
  Then Estimate is not deleted and estimate details are displayed in estimate overview page grid

Scenario: Create Estimate Together With A Project
	Given Estimator is in projects page
	When Estimator created an estimate together with a project
	Then Estimate and project are created and opened
  And Estimate and project share the same details in the grid

Scenario: Create Estimate By Selecting A Project
	Given Estimator created a project
	When Estimator created an estimate and selects a project
	Then Estimate is created within selected project
  And Estimate details are displayed in estimates overview page grid

Scenario: Edit Estimate by moving in another project
  Given Estimator created a project
  And Estimator created an estimate
  When Estimator click on the estimate in the grid and click on edit icon
  Then Selects another project and click on save button
  And Estimate is moved within selected project
