Feature: HelpPageTiles
	Check the information displayed on each tile/card on HELP page for each User role
	Click the button on each HELP page tile and verify the expected results for each User role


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


Scenario: Check button operation : Contact Information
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
Scenario: Check button operation : About Info    //
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Show About Info
  Then Verify the expected modal opens

    Examples:
		| UserRole        | 
		| Manufacturer    |

@Ignore
Scenario: Check button operation : My Profile     //
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Show My Profile
  Then Verify the expected modal opens

    Examples:
		| UserRole        | 
		| Manufacturer    |


@Ignore
Scenario: Check button operation : Subscriptions
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Show Subscriptions
  Then Verify the expected modal opens

    Examples:
		| UserRole        | 
		| Manufacturer    |


@Ignore
Scenario: Check button operation : Manufacturer User Guide PDF   ///
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Manufacturer - Open User Guide PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole       | 
		| Internal       |
    | Manufacturer   | 

@Ignore
Scenario: Check button operation : Contractor Overview PDF    ///
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Contractor - Open Overview PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole     | 
		| Internal     |
    | Contractor   |

@Ignore
Scenario: Check button operation : Distributor User Guide PDF    ///
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Distributor - Open User Guide PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole     | 
		| Internal     |

@Ignore
Scenario: Check button operation : Analytics Score Overview PDF    ///
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Overview - Open Overview PDF
	Then Verify the expected PDF file opens

    Examples:
		| UserRole       | 
		| Internal       |
    | Manufacturer   | 

@Ignore
Scenario: Check button operation : Licensing Portal    //
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Licensing - Go to Portal
	Then Verify the Trimble Licensing site opens 

    Examples:
		| UserRole       | 
		| Internal       |
    | Manufacturer   | 
		| Contractor     |


@Ignore
Scenario: Check button operation : Manufacturer-Release Notes
	Given the user '<UserRole>' has logged in
	And User opens the Help page
	When Click button: Manufacturer-Open Release Notes
	Then Verify the expected modal opens

    Examples:
		| UserRole       | 
		| Internal       |
    | Manufacturer   | 


@Ignore
Scenario: Check button operation : Contractor-Release Notes
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Contractor-Open Release Notes
  Then Verify the expected modal opens

    Examples:
		| UserRole     | 
		| Internal     |


@Ignore
Scenario: Check button operation : Distributor-Release Notes
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Distributor-Open Release Notes
  Then Verify the expected modal opens

    Examples:
		| UserRole     | 
		| Internal     |


@Ignore
Scenario: Check button operation : Terms of Service   //
	Given the user '<UserRole>' has logged in
	And User opens the Help page
  When Click button: Show Terms
  Then Verify the expected modal opens

    Examples:
		| UserRole        | 
		| Manufacturer    |
