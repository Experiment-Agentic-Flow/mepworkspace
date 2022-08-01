Feature: Navigate to Closeout
	Happy path workflow to Closeout

Scenario: Navigate to Closeout
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	When the user clicks on Closeout link
	Then closeout page is displayed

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
