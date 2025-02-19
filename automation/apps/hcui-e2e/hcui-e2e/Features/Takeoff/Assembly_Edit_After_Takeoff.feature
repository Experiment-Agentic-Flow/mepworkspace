Feature: Assembly_Edit_After_Takeoff 

Edit an Assembly in the Fullscreen Takeoff

@ignore
# This test is under ignore tag because of the bug HON-30990

Scenario: Edit quantity of a Count Only Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a count based assembly
	When the estimator edits the count in the edit takeoff assembly slider
	Then the edited count only assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |


@ignore
# This test is under ignore tag because of the bug HON-30990

  Scenario: Edit quantity of a Length Only Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a length based assembly
  When the estimator edits the length in the edit takeoff assembly slider
	Then the edited length only assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |

@ignore
# This test is under ignore tag because of the bug HON-30990

  Scenario: Edit quantity of a LnC Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a length and count based assembly
	When the estimator edits the length and count in the edit takeoff assembly slider
	Then the edited LnC assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Edit How Many Count Only Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a count based assembly
	When the estimator edits the How Many of first item in the edit takeoff assembly slider
	Then the edited count only assembly is displayed in Estimate Assemblies

    
Examples:
  | regionIndustry |
  | USElec         |


  Scenario: Takeoff an Estimate Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a count based assembly
	And the estimator edits the How Many of first item in the edit takeoff assembly slider
  When the estimator take off the edited count only assembly from estimate assembly tab
	Then the estimate assembly is displayed in audit trail grid

    
Examples:
  | regionIndustry |
  | USElec         |
