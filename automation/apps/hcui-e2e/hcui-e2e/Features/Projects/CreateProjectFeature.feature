@Projects
Feature: Create Project Feature

Scenario: Create Project tests
	Given the estimator for <regionIndustry> has logged in
  When the estimator clicks on Create Project button
  And Enters "Autotest" as project name
  And the estimator clicks on Create button
  Then Project is created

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
