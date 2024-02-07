Feature: Assembly_Edit_After_Takeoff

Edit an Assembly in the Fullscreen Takeoff

Scenario: Edit quantity of a Count Only Assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for a count based assembly
  And the estimator takes off the count based assembly content
	When the estimator edits the count in the edit takeoff assembly slider
	Then the edited count only assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Edit quantity of a Length Only Assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for length based assembly
  And the estimator takes off the length based assembly content
	When the estimator edits the length in the edit takeoff assembly slider
	Then the edited length only assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |


  Scenario: Edit quantity of a LnC Assembly
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator searches for length and count based assembly
  And the estimator takes off the length and count based assembly content
	When the estimator edits the length and count in the edit takeoff assembly slider
	Then the edited LnC assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |

