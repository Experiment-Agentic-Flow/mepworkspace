@Ignore
#This feature file has been ignored due to a bug HON-30102
Feature: Change Scale In Graphical Takeoff To Update An Item In Audit Trail

Test to verify changing the scale and updating an item in audit trail

Scenario: Estimator changes the scale for a Count based Trade Service item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Trade Service item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated count based Trade Service item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Trade Service item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Trade Service item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated length based Trade Service item is displayed in audit trail
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Count based Custom item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Custom item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated count based Custom item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Custom item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Custom item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated length based Custom item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

 Scenario: Estimator changes the scale for a Count based Assembly item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count only Assembly item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated count only Assembly item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Assembly item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length only Assembly item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated length only Assembly item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length and Count based Assembly item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length and Count Assembly item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated length and count only Assembly item is displayed in audit trail
    
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Count based Item Library item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Item Library item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated count based Item Library is displayed audit trail
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Item Library item
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Item Library item in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated length based Item Library is displayed audit trail
      Examples:
		  | regionIndustry |
		  | USElec         |
   
Scenario: Estimator changes the scale for a Count based Trade Service favourites item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count based Trade Service item from Favorites in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated count based Trade Service item from Favorites is displayed in audit trail
      Examples:
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator changes the scale for a Length based Trade Service favourites item 
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length based Trade Service item from Favorites in Graphical Takeoff
    When the estimator selects scale as OneSixteenthToOne
    Then the updated length based Trade Service item from Favorites is displayed in audit trail
      Examples:
		  | regionIndustry |
		  | USElec         |




