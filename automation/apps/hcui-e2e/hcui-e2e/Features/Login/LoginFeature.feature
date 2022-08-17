@Login 
Feature: Login

Scenario: Login to application
	Given the estimator for <regionIndustry> has logged in
	Then the estimator is presented with the projects list page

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

Scenario: Signout and cancel
  Given the estimator for <regionIndustry> has logged in
  And the projects list page has loaded
	When the estimator for <regionIndustry> selects to signout
	And then cancels the signout process
	Then the estimator remains on projects list page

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
