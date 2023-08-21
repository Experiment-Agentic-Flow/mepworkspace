Feature: LoadingReportsPage
  Navigate to Reports page and load the report on each tab, for all Users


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


@ReportsPage
Scenario: Manufacturer Item Search report - data fields
 Given the user '<UserRole>' has logged in
 When User opens the ItemSearch report and loads report data
 Then Report data is displayed

     Examples:
	 | UserRole           |
   | Manufacturer       | 
