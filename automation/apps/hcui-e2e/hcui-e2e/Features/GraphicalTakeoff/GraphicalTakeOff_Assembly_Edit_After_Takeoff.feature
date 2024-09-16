@Ignore
# This is ignored because of the bug HON-28646
Feature: GraphicalTakeOff_Assembly_Edit_After_Takeoff 

Edit an Assembly in the Graphical Takeoff


  Scenario: Edit quantity of a linked Count Only Assembly in Graphical 
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Count only Assembly item in Graphical Takeoff
  When the estimator opens the edit takeoff assembly slider
	Then the quantities cannot be edited

Examples:
  | regionIndustry |
  | USElec         |


  Scenario: Edit quantity of a linked Length Only Assembly in Graphical 
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length only Assembly item in Graphical Takeoff
  When the estimator opens the edit takeoff assembly slider
	Then the quantities cannot be edited
    
Examples:
  | regionIndustry |
  | USElec         |

  Scenario: Edit quantity of a linked Length and Count Assembly in Graphical 
	Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
  When the estimator opens the edit takeoff assembly slider
	Then the quantities cannot be edited
    
Examples:
  | regionIndustry |
  | USElec         |
