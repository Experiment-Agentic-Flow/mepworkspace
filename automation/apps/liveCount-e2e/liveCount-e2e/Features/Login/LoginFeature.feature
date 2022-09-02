@Login 
Feature: Lcc Login

Scenario: Lcc Logon with valid credentials
	Given the estimator for <regionIndustry> has logged in
	Then the estimator is presented with the jobs list page

  Examples: 
  	| regionIndustry |
		| LcSelenium     |

Scenario: Cancel Sign Out from LCC via Jobs Page
  Given the estimator for <regionIndustry> has logged in
  And the jobs list page has loaded
  When the estimator for <regionIndustry> selects to signout
	And then cancels the signout process
	Then the estimator remains on jobs list page

  Examples: 
  	| regionIndustry |
		| LcSelenium     |


Scenario: Complete Sign Out from LCC via Jobs Page
  Given the estimator for <regionIndustry> has logged in
  And the jobs list page has loaded
  When the estimator for <regionIndustry> selects to signout
	And the estimator completes the signout process
  Then the estimator is presented with the TID login page

    Examples: 
  	| regionIndustry |
		| LcSelenium     |
