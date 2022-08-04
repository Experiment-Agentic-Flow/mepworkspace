Feature: Navigate to Summary
	Happy path workflow to Summary

Scenario: Navigate to Summary
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	When the user clicks on Summary link
	Then summary page is displayed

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
