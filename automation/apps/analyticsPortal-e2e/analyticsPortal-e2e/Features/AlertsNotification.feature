Feature: AlertsNotification

A Manufacturer Premium user enters the selections for creating a new Alert

@AlertsPage
Scenario: Create Item Search Daily Alert - using default selections
 Given the user '<UserRole>' has logged in
 When User starts a new ItemSearch Daily Alert with All catalog items
 Then Assert the summary details for the new Alert 

     Examples:
	 | UserRole           |
   | Manufacturer       |


@AlertsPage
Scenario: Create Item Search Weekly Alert - select 1 catalog item
 Given the user '<UserRole>' has logged in
 When User starts a new ItemSearch Weekly Alert with one catalog items
 Then Assert the summary details for the new Alert 

     Examples:
	 | UserRole           |
   | Manufacturer       |


Scenario: Create AdImpressions Daily Alert - one ad, default selections
 Given the user '<UserRole>' has logged in
 When User starts a new AdImpression Daily Alert with one ad selection
 Then Assert the summary details for the new Alert 

     Examples:
	 | UserRole           |
   | Manufacturer       |


Scenario: Create AdClick Weekly Alert - using default selections
 Given the user '<UserRole>' has logged in
 When User starts a new AdClick Weekly Alert with All ad selection
 Then Assert the summary details for the new Alert 

     Examples:
	 | UserRole           |
   | Manufacturer       |
