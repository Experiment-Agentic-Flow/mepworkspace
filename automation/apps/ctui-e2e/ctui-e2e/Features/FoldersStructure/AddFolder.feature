Feature: AddFolder

@Ignore
Scenario: Add folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
	When the estimator adds a folder
	Then the folder is present in the folders structure

  Examples:
		| regionIndustry |
#		| CAElec         |
#       | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

@Ignore
Scenario: Cancel adding folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
	When the estimator adds a folder
    And the estimator cancel adding a folder 
	Then the folder is not present in the folders structure

  Examples:
		| regionIndustry |
#		| CAElec         |
#       | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |
