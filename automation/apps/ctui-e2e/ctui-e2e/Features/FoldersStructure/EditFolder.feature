Feature: EditFolder

@Ignore
Scenario: Edit folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
    And the estimator adds a folder
    And the estimator selects a folder
	When the estimator edits folder name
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
Scenario: Cancel edit folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
    And the estimator adds a folder
    And the estimator selects a folder
    When the estimator cancel editing folder name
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
