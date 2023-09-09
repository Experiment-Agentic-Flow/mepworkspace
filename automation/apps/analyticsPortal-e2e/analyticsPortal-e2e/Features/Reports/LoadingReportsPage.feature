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


@ReportsPage
Scenario: Manufacturer Item Search - view report titles and content
 Given the user '<UserRole>' has logged in
 When User opens ItemSearch report and views titles and report data
 Then Report data is displayed

     Examples:
	 | UserRole           |
   | Manufacturer       | 


@ReportsPage
Scenario: Manufacturer Item Search - check loading of data and filter selections
 Given the user '<UserRole>' has logged in
 When User opens ItemSearch report and views titles and report data
 And Report filters are selected and report data checked again
 Then The report data has reloaded after filter selections completed

     Examples:
	 | UserRole           |
   | Manufacturer       |
