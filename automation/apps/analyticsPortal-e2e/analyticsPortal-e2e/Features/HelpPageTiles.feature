Feature: HelpPageTiles
	Check the information displayed on each tile/card on HELP page for each User role
	Click the button on each HELP page tile and verify the expected results for each User role


@HelpPage
Scenario: Check titles + text on all Help page tiles for each User role
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Read the text from each Tile on Help page
	Then Text is correct on all Help-page tiles for this User role

      Examples:
		| UserRole          | 
		| InternalUser      |
    | Manufacturer      | 
		| Contractor        |
    | ManufacturerBasic |

@HelpPage
Scenario: Check button operation - Contact Information
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Open Contact Information
  Then Verify the expected modal opens

    Examples:
		| UserRole          | 
		| InternalUser      |
    | Manufacturer      | 
		| Contractor        |
    | ManufacturerBasic |


@Ignore
@HelpPage
Scenario: Check button operation - About Info
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Show About Info
  Then Verify the expected modal opens

    Examples:
		| UserRole        | 
		| Manufacturer    |

@Ignore
@HelpPage
Scenario: Check button operation - My Profile
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Show My Profile
  Then Verify the expected modal opens

    Examples:
		| UserRole        | 
		| Manufacturer    |

@HelpPage
Scenario: Check button operation - Manufacturer User Guide PDF
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Manufacturer - Open User Guide PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole           |
    | InternalUser       |
    | Manufacturer       |
    | ManufacturerBasic  |

@HelpPage
Scenario: Check button operation - Contractor Overview PDF
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Contractor - Open Overview PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole       | 
		| InternalUser   |
    | Contractor     |

@Ignore
@HelpPage
Scenario: Check button operation - Analytics Score Overview PDF
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Analytics Score Overview - Open PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole           | 
		| InternalUser       |
    | Manufacturer       |
    | ManufacturerBasic  |

@HelpPage
Scenario: Check button operation - Licensing Portal
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Licensing - Go to Portal
	Then Verify the Trimble Licensing site opens 

    Examples:
		| UserRole           | 
		| InternalUser       |
    | Manufacturer       |
    | ManufacturerBasic  |
		| Contractor         |


@Ignore
@HelpPage
Scenario: Check button operation - Manufacturer-Release Notes
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Manufacturer-Open Release Notes
	Then Verify the expected modal opens

    Examples:
		| UserRole       | 
		| Internal       |
    | Manufacturer   | 

@HelpPage
Scenario: Check button operation - Terms of Service
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Show Terms
  Then Verify the expected modal opens

    Examples:
		| UserRole           | 
    | Manufacturer       |
    | ManufacturerBasic  |
