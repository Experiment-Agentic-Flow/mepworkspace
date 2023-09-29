Feature: ManufacturerReports
  Navigate to Reports page and load the specified report, for Manufacturer or Manufactuer-Basic Users


@ReportsPage
Scenario: Manufacturer Item Search - view report titles and content
 Given the user '<UserRole>' has logged in
 When User opens ItemSearch report and views titles and report data
 Then Report data is displayed

     Examples:
	 | UserRole           |
   | Manufacturer       | 


@ReportsPage
Scenario: Manufacturer Item Search - select filters and load report data
 Given the user '<UserRole>' has logged in
 When User opens ItemSearch report and views titles and report data
 And Report filters are selected and report data checked again
 Then The report data has reloaded after filter selections completed

     Examples:
	 | UserRole           |
   | Manufacturer       |


@ReportsPage
Scenario: Manufacturer Content Health - view report titles and content
 Given the user '<UserRole>' has logged in
 When User opens ContentHealth report and views titles and report data
 Then Report data is displayed

     Examples:
	 | UserRole           |
   | Manufacturer       |
   | ManufacturerBasic  |


@ReportsPage
Scenario: Manufacturer Content Health - select filters and load report data
 Given the user '<UserRole>' has logged in
 When User opens ContentHealth report and views titles and report data
 And Report filters are selected and report data checked again
 Then The report data has reloaded after filter selections completed

     Examples:
	 | UserRole           |
   | Manufacturer       |
   | ManufacturerBasic  |

