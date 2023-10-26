Feature: DrilldownSearch

	Tests for Drilldown search

  Drilldown search   

@contentSearch
Scenario: Drilldown Search a length based Trade Service item in full screen
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for count based Trade Service using the drilldown search
  Then the Takeoff Panel Grid contains correct count based Trade Service item details

Examples:
  | regionIndustry |
  | USElec         |
