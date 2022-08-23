Feature: ContentSearch
	Tests for Content Search

@contentSearch
Scenario: Content search in Trade Service, Luckins and IGH
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
#	When the estimator clicks on Continue without drawing button
  When the estimator selects an option to continue without drawing
	And the estimator searches for content
	And the estimator takes off the content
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
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	When the estimator selects an option to continue without drawing
	And the estimator searches for content
	And the estimator cancels take off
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
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	When the estimator selects an option to continue without drawing
	And the estimator searches for assembly content
	And the estimator takes off the content
	Then the assembly content is displayed in the audit trail

  Examples:
		| regionIndustry |
#		| CAElec         |    
		| USElec         |

@contentSearch
Scenario: Cancel Content Search for NA Elec Assemblies
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project 
	When the estimator selects an option to continue without drawing
	And the estimator searches for assembly content
	And the estimator cancels take off
	Then the content is not displayed in the audit trail

  Examples:
		| regionIndustry |
#		| CAElec         |    
		| USElec         |
