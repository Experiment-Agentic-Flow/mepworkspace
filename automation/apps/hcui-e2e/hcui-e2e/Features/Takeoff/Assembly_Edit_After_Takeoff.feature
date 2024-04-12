Feature: Assembly_Edit_After_Takeoff 

Edit an Assembly in the Fullscreen Takeoff

Scenario: Edit quantity of a Count Only Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a count based assembly
	When the estimator edits the count in the edit takeoff assembly slider
	Then the edited count only assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Edit quantity of a Length Only Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a length based assembly
  When the estimator edits the length in the edit takeoff assembly slider
	Then the edited length only assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |


  Scenario: Edit quantity of a LnC Assembly in Fullscreen
	Given the estimator for <regionIndustry> has logged in
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator choose to take off a length and count based assembly
	When the estimator edits the length and count in the edit takeoff assembly slider
	Then the edited LnC assembly is displayed in the audit trail

    
Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Edit quantity of a linked Count Only Assembly in Graphical 
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator opens the edit takeoff assembly slider
	Then the quantity input fields are disabled
  And the values can only be edited on drawing message is displayed

Examples:
  | regionIndustry |
  | USElec         |


  Scenario: Edit quantity of a linked Length Only Assembly in Graphical 
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly item in Graphical Takeoff
  When the estimator opens the edit takeoff assembly slider
	Then the quantity input fields are disabled
  And the values can only be edited on drawing message is displayed
    
Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Edit quantity of a linked Length and Count Assembly in Graphical 
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
  When the estimator opens the edit takeoff assembly slider
	Then the quantity input fields are disabled
  And the values can only be edited on drawing message is displayed
    
Examples:
  | regionIndustry |
  | USElec         |
