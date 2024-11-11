@Login 
Feature: Lcc Login

Scenario: Lcc Logon with valid credentials
	Given the estimator for <regionIndustry> has logged in
	Then the estimator is presented with the all jobs list page

  Examples: 
  	| regionIndustry |
		| LcSelenium     |

Scenario: Cancel Sign Out from LCC via All Jobs Page
  Given the estimator for <regionIndustry> has logged in
  And the all jobs list page has loaded
  When the estimator for <regionIndustry> selects to signout
	And then cancels the signout process
	Then the estimator remains on all jobs list page

  Examples: 
  	| regionIndustry |
		| LcSelenium     |
