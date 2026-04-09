Feature: Send Quotes
	
@p1 @willow
 Scenario: Estimator takeoff a Count only Assembly Item and verify the Send Quotes in Summary
	  Given the estimator for <regionIndustry> has logged in
    And the estimator takeoff a Count only Assembly item in Fullscreen Takeoff
    When the estimator navigates to Summary and Send Quotes
    Then the Quote details are displayed in the Summary grid

    Examples: 
		  | regionIndustry |
		  | USElec         |



