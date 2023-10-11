Feature: Assembly_TakeOff_From_DrillDown

 Implement test to Verify a Assembly item from Drilldowns - Assembly Group

@tag1
Scenario: Verify Assembly from Drilldown
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator drillsdown and opens an assembly
  Then the correct details are shown in the side panel

  
Examples:
  | regionIndustry |
  | USElec         |
