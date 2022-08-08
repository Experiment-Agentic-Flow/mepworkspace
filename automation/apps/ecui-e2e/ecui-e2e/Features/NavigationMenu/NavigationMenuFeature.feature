Feature: Left Navigation Panel 

@Smoke
Scenario: Navigate to Cost Libraries
	When the user clicks the cost libraries menu link
	Then the cost libraries page should appear

@Smoke
Scenario: Navigate to Estimates
  When the user clicks the estimates menu link
  Then the estimates page should appear

@Smoke
Scenario: Navigate to Projects
  When the user clicks the projects menu link
  Then the projects page should appear
