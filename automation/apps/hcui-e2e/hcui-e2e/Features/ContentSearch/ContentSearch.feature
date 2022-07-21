Feature: ContentSearch
	Tests for Content Search

@contentSearch
Scenario: Content search in Trade Service, Luckins and IGH
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project 
#	When the user clicks on Continue without drawing button
  When the user selects an option to continue without drawing
	And the user searches for content
	And the user takes off the content
	Then the content is displayed in the audit trail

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

@contentSearch
Scenario: Cancel content search in Trade Service, Luckins and IGH
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project 
	When the user selects an option to continue without drawing
	And the user searches for content
	And the user cancels take off
	Then the content is not displayed in the audit trail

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

@contentSearch
Scenario: Content Search for NA Elec Assemblies
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project 
	When the user selects an option to continue without drawing
	And the user searches for assembly content
	And the user takes off the content
	Then the assembly content is displayed in the audit trail

  Examples:
		| regionIndustry |
#		| CAElec         |    
		| USElec         |

@contentSearch
Scenario: Cancel Content Search for NA Elec Assemblies
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project 
	When the user selects an option to continue without drawing
	And the user searches for assembly content
	And the user cancels take off
	Then the content is not displayed in the audit trail

  Examples:
		| regionIndustry |
#		| CAElec         |    
		| USElec         |
