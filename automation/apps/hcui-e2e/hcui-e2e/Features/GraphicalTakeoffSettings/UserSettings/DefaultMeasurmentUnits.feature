@ignore
Feature: Default Measurement Units Stage Testing
	

@ignore
Scenario: Verify Default Measurement Units overview
	Given the estimator for <regionIndustry> has logged in
	When the estimator navigates to User Settings
	Then there is a Default Measurment Units section
  And it contains an Imperial (feet, inches) radio button
  And it contains a Metric (centimeters, meters) radio button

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
Scenario: Verify Imperial (feet, inches) setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks the Imperial (feet, inches) radio button
  And navigates to another page
  And navigates to User Settings
  Then the Imperial (feet, inches) radio button is checked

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
Scenario: Verify Metric (centimeters, meters) setting is retained 
  Given the estimator for {regionIndustry} has logged in
  When the estimator navigates to User Settings
  And checks the Metric (centimeters, meters) radio button
  And navigates to another page
  And navigates to User Settings
  Then the Metric (centimeters, meters) radio button is checked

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
Scenario: Verify Imperial (feet, inches) behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected the Imperial (feet, inches) radio button in User Settings
  When the estimator creates an Estimate
  Then the Imperial (feet, inches) radio button is selected on the Create Estimate dialogue
  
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
Scenario: Verify Metric (centimeters, meters) behaviour on the canvas
  Given the estimator for {regionIndustry} has logged in
  And the estimator has selected the Metric (centimeters, meters) radio button in User Settings
  When the estimator creates an Estimate
  Then the Metric (centimeters, meters) radio button is selected on the Create Estimate dialogue
  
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

