Feature: LoadingReportsPage
  Navigate to Reports page and load the specified report


@ReportsPage
Scenario: Reports page - Load the report on each tab
 Given the user '<UserRole>' has logged in
 When User visits all report tabs on Reports page
 Then Assert all expected pages are displayed

     Examples:
	 | UserRole           |
   | InternalUser       | 
	 | Contractor         |
   | Manufacturer       |
   | ManufacturerBasic  |
