Feature: AssemblyLibrary_Takeoff

Search and takeoff assembly library items

@Ignore
Scenario: Takeoff an assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Assembly Library
  And the estimator creates a new assembly
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
	When the estimator searches and takeoff an assembly
  Then the assembly is displayed in the audit trail

  Examples:
		| regionIndustry |
		| USElec         |
    | USMech         |
