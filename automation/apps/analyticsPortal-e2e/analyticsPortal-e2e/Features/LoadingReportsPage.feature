Feature: LoadingReportsPage
  Navigate to Reports page and load the report on each tab, all User roles

@ReportsPage
Scenario: Reports page - Load the report on each tab - Manufacturer users
 Given the user '<UserRole>' has logged in
 When User loads the default report on Reports page
 And User visits the next tab on Reports page
 Then Assert all expected tabs are displayed

     Examples:
	 | UserRole           |
	 | Manufacturer       | 
	 | ManufacturerBasic  |

@Ignore
@ReportsPage
Scenario: Reports page - Load the report on each tab - Contractor users
 Given the user '<UserRole>' has logged in
 When User loads the default report on Reports page
 And User visits the Mepcontent tab on Reports page
 And User visits the Fabshop tab on Reports page
 Then Assert all expected pages are displayed

     Examples:
	 | UserRole        |
	 | Contractor      | 

@Ignore
@ReportsPage
Scenario: Reports page - Load the report on each tab - Internal users
 Given the user '<UserRole>' has logged in
 When User loads the default report on Reports page
 And User visits the Trimble Components tab on Reports page
 Then Assert all expected pages are displayed

     Examples:
	 | UserRole           |
	 | InternalUser       | 

