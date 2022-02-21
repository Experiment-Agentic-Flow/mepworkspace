@CHMech @smoke
Feature: CHMechLogonFeature

Scenario: CH Mech Logon to application
	When Estimator choose company and click continue button
  Then Estimator is redirected to projects page

Scenario: CH Mech Signout and cancel
  Given Estimator click on user setting icon
	When Estimator click cancel in prompt dialog
  Then Estimator remains in projects page
