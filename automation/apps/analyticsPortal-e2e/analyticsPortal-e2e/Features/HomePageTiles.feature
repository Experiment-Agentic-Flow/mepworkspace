Feature: HomePageTiles
	Click the button on each HOME page tile and verify the expected results for each User role


@Ignore
@HomePage
Scenario: Check text on Home page tiles for specified User roles
	Given the user '<UserRole>' has logged in
	And User opens the Home page
	When Read the title and text description on each Home page tile
	Then Text is correct on all Home-page tiles

      Examples:
		| UserRole     | 
		| Internal     |
		| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - Reports
	Given the user '<UserRole>' has logged in
	And User opens the Home page
	When Click button: Reports
	Then Verify the specified page opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - Help
	Given the user '<UserRole>' has logged in
	And User opens the Home page
	When Click button: Help
	Then Verify the specified page opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - Contacts
	Given the user '<UserRole>' has logged in
	And User opens the Home page
	When Click button: Contacts
	Then Verify the specified page opens

    Examples:
		| UserRole     | 
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - My Profile
	Given the user '<UserRole>' has logged in
	And User opens the Home page
	When Click button: Show My Profile
  Then Verify the expected modal opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - Subscriptions
	Given the user '<UserRole>' has logged in
	And User opens the Home page
  When Click button: Show Subscriptions
  Then Verify the expected modal opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - About Info
	Given the user '<UserRole>' has logged in
	And User opens the Home page
  When Click button: Show About Info
  Then Verify the expected modal opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - Licensing Portal
	Given the user '<UserRole>' has logged in
	And User opens the Home page
	When Click button: Licensing - Go to Portal
	Then Verify the Trimble Licensing site opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |


@Ignore
@HomePage
Scenario: Check button operation - Terms of Service
	Given the user '<UserRole>' has logged in
	And User opens the Home page
  When Click button: Show Terms
  Then Verify the expected modal opens

    Examples:
		| UserRole     | 
		| Internal     |
  	| Contractor   |
