Feature: Left Navigation Panel 

@Smoke
Scenario: Navigate to Cost Libraries
	When the user clicks the cost libraries menu link
	Then the cost libraries should appear

@Smoke
Scenario: Navigate to Estimate
  When the user clicks the estimate menu link
  Then the estimate should appear

@Smoke
Scenario: Navigate to Project
  When the user clicks the project menu link
  Then the project should appear
