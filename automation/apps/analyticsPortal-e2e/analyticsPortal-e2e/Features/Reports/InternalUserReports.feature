Feature: InternalUserReports
  Navigate to Reports page and load the specified report, for Internal Users


@ReportsPage
Scenario: Trimble Construction Content report - view report titles and content
 Given the user '<UserRole>' has logged in
 When User opens TrimbleConstructionContent report and views titles and report data
 Then Report data is displayed

     Examples:
	 | UserRole           |
   | InternalUser       | 


@ReportsPage
Scenario: Trimble Construction Content report - select filters and load report data
 Given the user '<UserRole>' has logged in
 When User opens TrimbleConstructionContent report and views titles and report data
 And Report filters are selected and report data checked again
 Then The report data has reloaded after filter selections completed

     Examples:
	 | UserRole           |
   | InternalUser       |
