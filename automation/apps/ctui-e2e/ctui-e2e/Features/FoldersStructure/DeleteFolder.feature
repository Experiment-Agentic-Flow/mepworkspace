Feature: DeleteFolder

@Ignore
Scenario: Delete folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator enter valid data
  And the estimator clicks on create button
  And the estimator selects folder
	When the estimator deletes folder 
	Then the folder is deleted from the folders structure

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
Scenario: Cancel delete folder in the structure
	Given the estimator for <regionIndustry> has logged in
	And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator enter valid data
  And the estimator clicks on create button
  And the estimator selects folder
	When the estimator cancel delete folder 
	Then the folder is not deleted from the folders structure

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
