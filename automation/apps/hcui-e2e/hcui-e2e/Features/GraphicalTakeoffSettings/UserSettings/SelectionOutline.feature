@ignore
Feature: Selection Outline Stage Testing
	

@ignore
Scenario: Verify Selection Outline overview
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to User Settings
	Then there is a Selection Outline section
  And it contains a Show Outline slider
  And it contains an Outline Color Color picker
  And it contains a Stroke Width input box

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
Scenario: Show Outline on setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And turns Show Outline on
  And navigates to another page
  And navigates to User Settings
  Then Show Outline is turned on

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
  Scenario: Show Outline off setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And turns Show Outline off
  And navigates to another page
  And navigates to User Settings
  Then Show Outline is turned off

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
  Scenario: Outline Color is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And changes Outline Color
  And navigates to another page
  And navigates to User Settings
  Then Outline Color is the same color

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
 Scenario: Stroke Width is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And changes Stroke Width
  And navigates to another page
  And navigates to User Settings
  Then Stroke Width is the same value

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
Scenario: Verify Show Outline on behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has turned Show Outline on in User Settings
  When the estimator selects a Length annotation with multiple segments on the canvas
  Then the Outline is displayed on all segments
  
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
Scenario: Verify Show Outline off behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has turned Show Outline off in User Settings
  When the estimator selects a Length annotation with multiple segments on the canvas
  Then the Outline is not displayed on any segments
  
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
Scenario: Verify Outline Color behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has turned Show Outline on in User Settings
  And the estimator has set an Outline color in User Settings
  When the estimator selects a Length annotation with multiple segments on the canvas
  Then the Outline color displayed is the same as was set 
  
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
Scenario: Verify Stroke Width behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has turned Show Outline on in User Settings
  And the estimator has set Stroke Width in User Settings
  When the estimator selects a Length annotation with multiple segments on the canvas
  Then the Stroke Width displayed is the same as was set 
  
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

