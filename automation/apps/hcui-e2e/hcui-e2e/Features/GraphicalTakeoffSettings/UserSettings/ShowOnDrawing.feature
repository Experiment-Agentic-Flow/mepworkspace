@ignore
Feature: Show On Drawing Stge Testing
	

@ignore
Scenario: Verify Show On Drawing overview
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to User Settings
	Then there is a Show On Drawing section
  And it contains a Segment Length setting
  And a Point Text setting
  And the Segment Length setting contains a Show when selected radio button
  And the Segment Length setting contains a Show never radio button
  And the Point Text setting contains a Show when selected radio button
  And the Point Text setting contains a Show never radio button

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
Scenario: Verify Segment Length Show when selected setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks the Segment Length Show when selected radio button
  And navigates to another page
  And navigates to User Settings
  Then the Segment Length Show when selected radio button is checked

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
Scenario: Verify Segment Length Show never setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks the Segment Length Show never radio button
  And navigates to another page
  And navigates to User Settings
  Then the Segment Length Show never radio button is checked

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
Scenario: Verify show length behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected Segment Length Show when selected radio button in User Settings
  And the estimator adds a Length annotation with multiple segments to the canvas
  When the estimator selects the annotation
  Then the segment length is displayed on all segments
  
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
Scenario: Verify show length never behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected Segment Length Show never radio button in User Settings
  And the estimator adds a Length annotation with multiple segments to the canvas
  When the estimator selects the annotation
  Then the segment length is not displayed on any segments
  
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
Scenario: Verify Point Text Show always setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks the Pont Text Show always radio button
  And navigates to another page
  And navigates to User Settings
  Then the Point Text Show when selected radio button is checked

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
Scenario: Verify Point Text Show never setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks the Point Text Show never radio button
  And navigates to another page
  And navigates to User Settings
  Then the Point Text Show never radio button is checked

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
Scenario: Verify Point Text Show always (length) behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected Point Text Show always radio button in User Settings
  When the estimator adds a Length annotation with multiple points
  Then the point text is displayed on all points
  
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
Scenario: Verify Point Text Show never (length) behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected Point Text Show never radio button in User Settings
  When the estimator adds a Length annotation with multiple points
  Then the point text is not displayed on any points
  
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
Scenario: Verify Point Text Show always (count) behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected Point Text Show always radio button in User Settings
  When the estimator adds a Count annotation with multiple points
  Then the point text is displayed on all points
  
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
Scenario: Verify Point Text Show never (count) behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected Point Text Show never radio button in User Settings
  When the estimator adds a Count annotation with multiple points
  Then the point text is not displayed on any points
    
     Examples:
		| regionIndustry |
		| CAElec         |
  	| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

