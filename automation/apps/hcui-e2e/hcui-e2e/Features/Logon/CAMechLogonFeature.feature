@CAMech @smoke
Feature: CAMechLogonFeature
	
Scenario: 01 CA Mech Logon to application
	When Estimator choose company and click continue button
  Then Estimator is redirected to projects page

Scenario: 02 CA Mech Signout and cancel
  Given Estimator click on user setting icon
	When Estimator click cancel in prompt dialog
  Then Estimator remains in projects page

Scenario: 03 CA Mech Signout from application
  Given Estimator click on user setting icon
	When Estimator click signout in prompt dialog
  Then Estimator is redirected to login page
