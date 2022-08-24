Feature: Navigate to Summary
	Happy path workflow to Summary

Scenario: Navigate to Summary
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	When the estimator clicks on Summary link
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
