Feature: MyProfile Modal
  Open the MyProfile modal and validate the user information displayed
  Verify the operation of controls for all User roles


@MyProfile
Scenario: Display Choose Customer information for each User role
 Given the user '<UserRole>' has logged in
 When User opens the Choose Customer modal
 Then Profile information for this User is displayed

     Examples:
	 | UserRole           |
   | InternalUser       | 
	 | Manufacturer       |
   | ManufacturerBasic  | 
	 | Contractor         |


@MyProfile
Scenario: Display MyProfile information for each User role
 Given the user '<UserRole>' has logged in
 When User opens the My Profile modal
 Then Profile information for this User is displayed   

     Examples:
	 | UserRole           |
   | InternalUser       | 
	 | Manufacturer       |
   | ManufacturerBasic  | 
	 | Contractor         |


@MyProfile
Scenario: Open Choose Customer and switch to affiliate customer
 Given the user '<UserRole>' has logged in
 When User opens the Choose Customer modal
 And User selects an Affiliate company
 Then Reports page displays reports for the selected company
 # Then Profile information for this User is displayed    # see step definition

     Examples:
	 | UserRole           |
	 | Manufacturer       |
   | ManufacturerBasic  | 
	 | Contractor         |


@MyProfile
Scenario: Open My Profile and switch to affiliate customer
 Given the user '<UserRole>' has logged in
 When User opens the My Profile modal
 And User clicks Choose Customer button and selects an Affiliate company
 Then Reports page displays reports for the selected company

     Examples:
	 | UserRole           |
	 | Manufacturer       |
   | ManufacturerBasic  | 
	 | Contractor         |


@MyProfile
 Scenario: Edit MyProfile for each User role
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And Update the user-editable fields and Save
  Then Updated information is displayed in MyProfile
  
     Examples:
	 | UserRole           |
   | InternalUser       | 
	 | Manufacturer       |
   | ManufacturerBasic  | 
	 | Contractor         |


@MyProfile
 Scenario: Edit MyProfile - Check Cancel/no change operation
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User makes changes and clicks Cancel/Close buttons
  Then Verify no change to user-editable fields in MyProfile

    Examples:
	 | UserRole           |
   | InternalUser       | 
	 | Manufacturer       |
   | ManufacturerBasic  | 
	 | Contractor         |


@Ignore
@MyProfile
 Scenario: Display MyProfile - Choose A Company tab for Internal User
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button
  Then Default report settings are displayed on Choose A Company tab

    Examples:
	 | UserRole      |
	 | InternalUser  |


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Choose A Company > Select Contractor report
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button and selects Contractor report type
  And User selects a Contractor company and Affiliate
  Then Report settings are updated on Choose a Company tab

    Examples:
	 | UserRole         | 
 	 | InternalUser     |


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Choose A Company > Select Manufacturer report
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button and selects Manufacturer report type
  And User selects a Manufacturer company and Affiliate
  Then Report settings are updated on Choose a Company tab

    Examples:
	 | UserRole        | 
 	 | InternalUser    |


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Choose A Company > Select Internal report
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button and selects Contractor report type
  And User changes Report Type from Contractor to Internal
  Then Report settings are updated on Choose a Company tab

    Examples:
	 | UserRole        |
   | InternalUser    |


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Choose A Company > Select Manufacturer report by text entry
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button and selects Manufacturer report type
  And User selects Company and Affiliate by text-entry
  Then Report settings are updated on Choose a Company tab

    Examples:
	 | UserRole        | 
 	 | InternalUser    |


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Choose A Company > Check cancel/no change operation
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button and selects Manufacturer report type
  And User selects a Manufacturer company and Affiliate
  And User tests X to clear setting in Company field
  And User tests Cancel button
  Then Verify no change to Report settings on Choose a Company tab

    Examples:
	 | UserRole        | 
 	 | InternalUser    |
