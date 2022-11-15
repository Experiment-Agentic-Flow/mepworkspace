Feature: AddFolder

@Ignore
Scenario: Add folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
	When the estimator adds a folder
  And enter valid data and click on create button
	Then the folder is added in the folders structure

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

@Ignore
Scenario: Cancel adding folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
	When the estimator adds a folder
  And enter valid data and click on cancel button
	Then the folder is not added in the folders structure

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
