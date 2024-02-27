Feature: Navigate to Closeout
	Happy path workflow to Closeout

Scenario: Navigate to Closeout
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	When the estimator clicks on Closeout link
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
