Feature: InternalUserReports
  Navigate to Reports page and load the report on each tab, for Internal Users


@ReportsPage
Scenario: Trimble Construction Content report - data fields
 Given the user '<UserRole>' has logged in
 When User opens the TrimbleConstructionContent report and loads report data
 Then Report data is displayed

     Examples:
	 | UserRole           |
   | InternalUser       | 
