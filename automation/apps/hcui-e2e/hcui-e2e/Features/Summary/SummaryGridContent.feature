@Ignore
#This feature file is ignored due to the bug HON-35150. Will be re-enabled once the bug is fixed.
Feature: SummaryGridContent

Tests to verify takeoff an item in Fullscreen Takeoff and verify the data in Summary grid


Scenario: Estimator takeoff a Count based Custom Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a count based Custom item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the count based Custom item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Length based Custom Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Custom item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the length based Custom item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Count based Trade Service Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a count based Trade Service item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the count based Trade Service item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Length based Trade Service Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Trade Service item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the length based Trade Service item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Count based Item Library Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a count based Item Library item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the count based Item Library item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Length based Item Library Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Item Library item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the length based Item Library item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Count based Favorites Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the count based Favorites item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Length based Favorites Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the length based Favorites item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Count only Assembly Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the count only Assembly item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Length only Assembly Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length only Assembly item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the length only Assembly item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |

Scenario: Estimator takeoff a Length and Count Assembly Item and verify the same in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff
    When the estimator navigates to Summary
    Then the length and count Assembly item is displayed in Summary grid

      Examples: 
		  | regionIndustry |
		  | USElec         |
