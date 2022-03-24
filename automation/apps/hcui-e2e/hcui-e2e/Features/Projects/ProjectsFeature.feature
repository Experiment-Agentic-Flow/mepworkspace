@ignore
Feature: ProjectsFeature

Scenario: Create Project
	Given Estimator is in projects page
	When Estimator click create project,enter valid data and click on create button
	Then Project is created and estimate overview page is displayed for the project
  And Project details are displayed in project overview page grid
  Examples:
  | Name      |
  | Project1  |

Scenario: Cancel Create Project
  Given Estimator is in projects page
	When Estimator click create project,enter valid data and click on cancel button
	Then Project is not created and remains in project overview page
  Examples:
  | Name      |
  | Project2  |

Scenario: Open Project
  Given Estimator created a project
	When Estimator double click on the project in the grid
	Then Project is opened and estimate overview page is displayed for the project
  Examples:
  | Name      |
  | Project3  |

Scenario: Edit Project
	Given Estimator created a project
	When Estimator click on the project in the grid and click on edit icon
  And Update data in the fields and click on save button
	Then Updated project details are displayed in project overview page grid

Scenario: Cancel edit Project
	Given Estimator created a project
	When Estimator click on the project in the grid and click on edit icon
  And Update data in the fields and click on cancel button
	Then Updated project details are not displayed in project overview page grid

Scenario: Delete Project
	Given Estimator created a project
	When Estimator click on the project in the grid and click on delete icon
  And Click Yes,Delete button in the prompt
	Then Project is deleted and project details are not displayed in project overview page grid

Scenario: Cancel delete Project
	Given Estimator created a project
	When Estimator click on the project in the grid and click on delete icon
  And Click cancel in the prompt
	Then Project is not deleted and project details are displayed in project overview page grid
