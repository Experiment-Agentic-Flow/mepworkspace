Feature: Continue With Drawing
    User can continue with drawing

Scenario: Create estimate with drawing
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project 
  When the estimator clicks on Continue with drawing button
  Then upload drawing page is displayed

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
