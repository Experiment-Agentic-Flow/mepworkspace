Feature: MyProfile Modal
  Open the MyProfile modal and Choose Company modals and validate the user information displayed
  Tests for switching to view different customer reports - feature is available to Internal users and parent company users with affiliate companies


@MyProfile
Scenario: Display Choose Customer modal for each User role
 Given the user '<UserRole>' has logged in
 When User opens the Choose Customer modal
 Then Profile information for this User is displayed

     Examples:
	 | UserRole           |
	 | Manufacturer       |
	 | ManufacturerBasic  |
	 | InternalUser       |
	 | Contractor         |


@MyProfile
Scenario: Display MyProfile modal for each User role
 Given the user '<UserRole>' has logged in
 When User opens the My Profile modal
 Then Profile information for this User is displayed  

     Examples:
	 | UserRole           | 
	 | Manufacturer       |
   | ManufacturerBasic  |
   | InternalUser       |
   | Contractor         |


@MyProfile
Scenario: Open Choose Customer and switch to affiliate customer
 Given the user '<UserRole>' has logged in
 When User visits Reports page and opens the Choose Customer modal
 And User selects an Affiliate company
 Then Reports page displays reports for the affiliate company

     Examples:
	 | UserRole           |
	 | Manufacturer       |
   | ManufacturerBasic  | 


@MyProfile
Scenario: Open My Profile and switch to affiliate customer
 Given the user '<UserRole>' has logged in
 When User visits Reports page and opens the My Profile modal
 And User clicks Choose Customer button and selects an Affiliate company
 Then Reports page displays reports for the affiliate company

     Examples:
	 | UserRole           |
	 | Manufacturer       |
   | ManufacturerBasic  | 


@MyProfile
 Scenario: Switch Companies for Internal user - Select a Manufacturer company
  Given the user '<UserRole>' has logged in
  When User visits Reports page and opens the Choose Customer modal
  And User changes Report Type and selects Manufacturer Company, Affiliate
  Then Reports page displays reports for the selected company

    Examples:
	 | UserRole        | 
 	 | InternalUser    |


@MyProfile
 Scenario: Switch Companies for Internal user - Select a Contractor company
  Given the user '<UserRole>' has logged in
  When User visits Reports page and opens the My Profile modal
  And User opens the Choose Customer modal
  And User changes Report Type and selects Contractor Company, Affiliate
  Then Reports page displays reports for the selected company

    Examples:
	 | UserRole        |
   | InternalUser    |


@MyProfile
 Scenario: Switch Companies for Internal user - Select Manufacturer company by text entry
  Given the user '<UserRole>' has logged in
  When User visits Reports page and opens the Choose Customer modal
  And User changes Report Type and selects Manufacturer Company and Affiliate by text-entry
  Then Reports page displays reports for the selected company

    Examples:
	 | UserRole        | 
 	 | InternalUser    |


@MyProfile
 Scenario: Switch Companies for Internal user - Check cancel/no change operation
  Given the user '<UserRole>' has logged in
  When User visits Reports page and opens the Choose Customer modal
  And User selects Manufacturer Report Type and selects Company and Affiliate
  And User tests clear text and Cancel buttons
  Then Verify no change to Report settings on Choose a Company tab

    Examples:
	 | UserRole        | 
 	 | InternalUser    |


@MyProfile
 Scenario: Edit MyProfile and Save Changes
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And Update the user editable fields and Save
  Then Updated information is displayed in MyProfile
  
     Examples:
	 | UserRole           |
	 | Manufacturer       |
   | ManufacturerBasic  |
   | InternalUser       | 


@MyProfile
 Scenario: Edit MyProfile - Check Cancel/no change operation
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User makes changes and clicks Cancel and Close buttons
  Then Verify no change to user-editable fields in MyProfile

    Examples:
	 | UserRole           | 
	 | Manufacturer       |
