Feature: Change Scale In Graphical Takeoff To Update An Item In Audit Trail

Test to verify changing the scale and updating an item in audit trail

Scenario: Estimator changes the scale for a Count based Trade Service item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Trade Service item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the count based Trade Service item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Trade Service item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Trade Service item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the length based Trade Service item is displayed in audit trail
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Count based custom item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Custom item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the count based custom item is displayed in audit trail grid
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Custom item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Custom item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the length based custom item is displayed in audit trail grid
    
      Examples:
		  | regionIndustry |
		  | USElec         |

      Scenario: Estimator changes the scale for a Count based Assembly item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count only Assembly item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the count only Assembly item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Assembly item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length only Assembly item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the length only Assembly item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length and Count based Assembly item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the length and count only Assembly item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |



