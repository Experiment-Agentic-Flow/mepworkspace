@Projects 
Feature: Create Project Feature

Scenario: Create Project tests
	Given the user for <regionIndustry> has logged in
  When the user clicks on Create Project button
     And Enters "Autotest" as project name
     And the user clicks on Create button
  Then Project is created

	Examples:
		| regionIndustry |
		#| CAElec         |
    #| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		| USMech         |
