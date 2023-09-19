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
