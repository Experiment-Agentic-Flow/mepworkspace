Feature: EditFolder

@Ignore
Scenario: Edit folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator enter valid data
  And the estimator clicks on create button
  And the estimator selects folder
	When the estimator edits folder name
  And the estimator updates data
  And the estimator clicks on save button
	Then the folder name is updated in the folders structure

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
Scenario: Cancel edit folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator enter valid data
  And the estimator clicks on create button
  And the estimator selects folder
	When the estimator edits folder name
  And the estimator updates data
  And the estimator clicks on cancel button
	Then the folder name is not updated in the folders structure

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
