@UKMech @smoke
Feature: UKMechLogonFeature

Scenario: UK Mech Logon to application
	When Estimator choose company and click continue button
  Then Estimator is redirected to projects page

Scenario: UK Mech Signout and cancel
  Given Estimator click on user setting icon
	When Estimator click cancel in prompt dialog
  Then Estimator remains in projects page

Scenario: UK Mech Signout from application
  Given Estimator click on user setting icon
	When Estimator click signout in prompt dialog
  Then Estimator is redirected to login page
