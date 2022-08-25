@Projects
Feature: Create Project Pop Up Feature

Scenario: 1 Create Project pop up test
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

Scenario: 2 Cancel Create Project pop up test
	Given the estimator for <regionIndustry> has logged in
  When the estimator clicks on Create Project button
  And clicks on cancel button on the pop up 
  Then a pop up dialogue is closed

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






