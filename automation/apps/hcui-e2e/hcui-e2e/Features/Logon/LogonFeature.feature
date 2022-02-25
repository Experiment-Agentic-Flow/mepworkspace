@Login
Feature: Login

Scenario: 1 Logon to application
	Given the user for <regionIndustry> has logged in
	Then the user is presented with the projects list page

	Examples:
		| regionIndustry |
		| CAElec         |
  	| CAMech         |
#		| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		#| USElec         |
		#| USMech         |

Scenario: 2 Signout and cancel
	When the user for <regionIndustry> selects to signout
	And then cancels the signout process
	Then the user remains on projects list page

	Examples:
		| regionIndustry |
		| CAElec         |
	 	| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		#| USElec         |
		#| USMech         |
