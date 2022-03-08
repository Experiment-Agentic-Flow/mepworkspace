@Login 
Feature: Lcc Login

Scenario: Lcc Logon with valid credentials
	Given the user for <regionIndustry> has logged in
	Then the user is presented with the jobs list page

  Examples: 
  	| regionIndustry |
		| CAElec         |

Scenario: Cancel Sign Out from LCC via Jobs Page
  Given the user for <regionIndustry> has logged in
  And the jobs list page has loaded
  When the user for <regionIndustry> selects to signout
	And then cancels the signout process
	Then the user remains on jobs list page

  Examples: 
  	| regionIndustry |
		| CAElec         |


Scenario: Complete Sign Out from LCC via Jobs Page
  Given the user for <regionIndustry> has logged in
  And the jobs list page has loaded
  When the user for <regionIndustry> selects to signout
	And the user completes the signout process
  Then the user is presented with the TID login page

    Examples: 
  	| regionIndustry |
		| CAElec         |
