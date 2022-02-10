@CHElec @smoke
Feature: CHElecLogonFeature

Scenario: CH Elec Logon to application
	When Estimator choose company and click continue button
  Then Estimator is redirected to projects page

Scenario: CH Elec Signout and cancel
  Given Estimator click on user setting icon
	When Estimator click cancel in prompt dialog
  Then Estimator remains in projects page

Scenario: CH Elec Signout from application
  Given Estimator click on user setting icon
	When Estimator click signout in prompt dialog
  Then Estimator is redirected to login page
