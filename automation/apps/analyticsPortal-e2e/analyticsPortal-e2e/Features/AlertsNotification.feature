Feature: AlertsNotification

A Manufacturer Premium user enters the selections for creating an ItemSearch Daily Alert

@AlertsPage
Scenario: Create Item Search Daily Alert - using default selections
 Given the user '<UserRole>' has logged in
 When User starts a new ItemSearch Daily Alert
 Then Assert the summary details for the new Alert 

     Examples:
	 | UserRole           |
   | Manufacturer       |
