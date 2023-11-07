Feature: MyProfile Modal
  Open the MyProfile modal and validate the user information displayed
  Testing switching customers for parent company users - using Choose Company and MyProfile modals
  Verify the operation of controls for all User roles


@MyProfile
Scenario: Display Choose Customer information for each User role
 Given the user '<UserRole>' has logged in
 When User opens the Choose Customer modal
 Then Profile information for this User is displayed

     Examples:
	 | UserRole           | 
	 | Manufacturer       |
   | ManufacturerBasic  |
   | InternalUser       |



@MyProfile
Scenario: Display MyProfile information for each User role
 Given the user '<UserRole>' has logged in
 When User opens the My Profile modal
 Then Profile information for this User is displayed  

     Examples:
	 | UserRole           | 
	 | Manufacturer       |
   | ManufacturerBasic  |
   | InternalUser       |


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


@Ignore
@MyProfile
 Scenario: Edit MyProfile for each User role
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And Update the user-editable fields and Save
  Then Updated information is displayed in MyProfile
  
     Examples:
	 | UserRole           |
	 | Manufacturer       |
   | ManufacturerBasic  | 


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Check Cancel/no change operation
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User makes changes and clicks Cancel/Close buttons
  Then Verify no change to user-editable fields in MyProfile

    Examples:
	 | UserRole           | 
	 | Manufacturer       |
   | ManufacturerBasic  | 


@Ignore
@MyProfile
 Scenario: Edit MyProfile - Choose A Company > Select a Contractor company
  Given the user '<UserRole>' has logged in
  When User opens the MyProfile modal
  And User clicks Choose Customer button and selects Contractor report type
  And User selects a Contractor company and Affiliate
  Then Report settings are updated on Choose a Company tab

    Examples:
	 | UserRole         | 
 	 | InternalUser     |


@MyProfile
 Scenario: Switch Companies for Internal user - Select a Manufacturer company
  Given the user '<UserRole>' has logged in
  When User visits Reports page and opens the Choose Customer modal
  And User changes Report Type and selects Manufacturer Company, Affiliate
  Then Reports page displays reports for the selected company

    Examples:
	 | UserRole        | 
 	 | InternalUser    |


@Ignore
@MyProfile
 Scenario: Switch Companies for Internal user - Select a Contractor then back to Internal
  Given the user '<UserRole>' has logged in
  When User visits Reports page and opens the Choose Customer modal
  #And User clicks Choose Customer button and selects Contractor report type
  #And User changes Report Type from Contractor to Internal
  And User changes Report Type and selects Contractor Company, Affiliate
  Then Reports page displays reports for the selected company

    Examples:
	 | UserRole        |
   | InternalUser    |


@Ignore
@MyProfile
 Scenario: Switch Companies for Internal user - Select Manufacturer company by text entry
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
