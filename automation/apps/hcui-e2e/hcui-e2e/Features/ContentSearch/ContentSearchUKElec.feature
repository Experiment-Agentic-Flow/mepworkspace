Feature: ContentSearchUKElec

Search/drilldown and takeoff UK assembly 

@p1 @phoenix
Scenario: Search and takeoff a UK assembly  
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator searches for a UK assembly
  And the estimator takesoff the UK assembly
  Then the assembly is displayed in the audit trail

  Examples:
		| regionIndustry |
		| UKElec         |


  Scenario: Drilldown and Takeoff a UK assembly  
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator drillsdown to a UK assembly
  And the estimator takesoff the UK assembly
  Then the assembly is displayed in the audit trail

  Examples:
		| regionIndustry |
		| UKElec         |
