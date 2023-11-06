Feature: AssemblyLibrary_Takeoff

Search and takeoff assembly library items

@Ignore
Scenario: Takeoff an assembly library 
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Assembly Library and creates a new assembly library
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator searches and takeoff an assembly library
  Then the assembly library is displayed in the audit trail

  Examples:
		| regionIndustry |
		| USElec         |
