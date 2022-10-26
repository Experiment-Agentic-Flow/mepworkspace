@ignore
Feature:Polar Stage Testing
	

@ignore
Scenario: Verify Polar overview
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to User Settings
	Then there is a Polar Settings section
  And it contains a Turn Polar Mode off while counting setting
  And there is a Polar Angles section section
  And the Polar Angles section contains radio buttons to select the Polar Angle

   Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Verify Turn Polar Mode off while counting (on) is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks Turn Polar Mode off while counting 
  And navigates to another page
  And navigates to User Settings
  Then Turn Polar Mode off while counting is checked

     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Verify Turn Polar Mode off while counting (off) is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And unchecks Turn Polar Mode off while counting 
  And navigates to another page
  And navigates to User Settings
  Then Turn Polar Mode off while counting is unchecked

     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Verify Polar Angles is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And selects a specific Polar Angle
  And navigates to another page
  And navigates to User Settings
  Then the same Polar Angle is selected

     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Verify Turn Polar Mode off while counting (on) on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has checked Turn Polar Mode off while counting on in User Settings
  And the estimator turns on Polar mode on the canvas
  When the estimator adds a Count annotation with multiple points
  Then the counts are not placed using the polar angle
  
     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Verify Turn Polar Mode off while counting (off) on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has unchecked Turn Polar Mode off while counting on in User Settings
  And the estimator turns on Polar mode on the canvas
  When the estimator adds a Count annotation with multiple points
  Then the counts are placed using the polar angle
  
     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@ignore
Scenario: Verify Polar Angle on the canvas (length)
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected a specific Polar Angle in User Settings
  And the estimator turns on Polar mode on the canvas
  When the estimator adds a Length annotation with multiple segments to the canvas
  Then the points are placed using the specific polar angle selected
  
     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |


@ignore
Scenario: Verify Polar Angle on the canvas (count)
  Given the estimator for {regionIndustry} has logged in
  And the estimator has unchecked Turn Polar Mode off while counting on in User Settings
  And the estimator has selected a specific Polar Angle in User Settings
  And the estimator turns on Polar mode on the canvas
  When the estimator adds a Count annotation with multiple points
  Then the counts are placed using the specific polar angle selected
  
     Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |
