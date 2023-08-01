Feature: AlertsNotification

A Manufacturer Premium user enters the selections for creating a new Alert or editing an existing Alert

@AlertsPage
Scenario: Create Item Search Daily Alert - using default selections
 Given the user '<UserRole>' has logged in
 When User starts a new ItemSearch Daily Alert with All catalog items
 Then A new alert has been created 

     Examples:
	 | UserRole           |
   | Manufacturer       |


@AlertsPage
Scenario: Create Item Search Weekly Alert - select 1 catalog item
 Given the user '<UserRole>' has logged in
 When User starts a new ItemSearch Weekly Alert with one catalog items
 Then A new alert has been created 

     Examples:
	 | UserRole           |
   | Manufacturer       |

@AlertsPage
Scenario: Create AdImpressions Daily Alert - one ad, default selections
 Given the user '<UserRole>' has logged in
 When User starts a new AdImpression Daily Alert with one ad selected
 Then A new alert has been created 

     Examples:
	 | UserRole           |
   | Manufacturer       |

@AlertsPage
Scenario: Create AdClick Weekly Alert - using default selections
 Given the user '<UserRole>' has logged in
 When User starts a new AdClick Weekly Alert with All ads selected
 Then A new alert has been created 

     Examples:
	 | UserRole           |
   | Manufacturer       |

@AlertsPage
Scenario: Edit an existing AdClick Alert 
 Given the user '<UserRole>' has logged in
 When User makes changes to existing Alert - AdClick, Trigger
 Then The changes for existing Alert are saved 

     Examples:
	 | UserRole           |
   | Manufacturer       |

@AlertsPage
Scenario: Edit an existing ItemSearch Alert 
 Given the user '<UserRole>' has logged in
 When User makes changes to existing Alert - ItemSearch, Trigger
 Then The changes for existing Alert are saved 

     Examples:
	 | UserRole           |
   | Manufacturer       |

@AlertsPage
Scenario: Verify details on an existing Ad Alert 
 Given the user '<UserRole>' has logged in
 When User selects an existing Alert - AdClick
 Then The Alert details are matched to the inputs when Alert was created 

     Examples:
	 | UserRole           |
   | Manufacturer       |

@AlertsPage
Scenario: Verify details on an existing ItemSearch Alert
 Given the user '<UserRole>' has logged in
 When User selects an existing Alert - ItemSearch
 Then The Alert details are matched to the inputs when Alert was created 

     Examples:
	 | UserRole           |
   | Manufacturer       |
