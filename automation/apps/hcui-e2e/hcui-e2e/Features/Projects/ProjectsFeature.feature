@Projects
Feature: ProjectsFeature

Scenario: Create Project pop up test
	Given the estimator for <regionIndustry> has logged in
  When the estimator clicks on Create Project button
  Then a pop up dialogue is displayed
  And Title of the pop up is "Create Project"

	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Create Project
	Given the estimator for <regionIndustry> has logged in
	When estimator clicks on Create Project button and inputs data in all fields and clicks on Create button
  Then Project is created and displayed in project overview page grid
 Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Cancel Create Project
  Given the estimator for <regionIndustry> has logged in
	When the estimator clicks on Create Project button and enters Project Name and clicks on Cancel button
	Then Project is not created
  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Open Project
  Given the estimator for <regionIndustry> has logged in
	When the estimator double click on the project in the grid
	Then Project is opened and estimate overview page is displayed for the project
  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Edit Project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on edit icon and update data in the fields and click on save button
	Then Updated project details are displayed in project overview page grid
  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Cancel edit Project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on edit icon and update data in the fields and click on cancel button
	Then Updated project details are not displayed in project overview page grid
  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Delete Project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on delete icon and click Yes,Delete button in the prompt
	Then Project is deleted and project details are not displayed in project overview page grid
  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Cancel delete Project
	Given the estimator for <regionIndustry> has logged in
	When the estimator click on the project and click on delete icon and click Cancel button in the prompt
	Then Project is not deleted and project details are displayed in project overview page grid
  Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

