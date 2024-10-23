#Feature: DeleteFolder
#
#Scenario: Delete folder in the structure
#	Given the estimator for <regionIndustry> has logged in
#	And the assemblies page has loaded
#    And the estimator adds a folder
#    And the estimator selects folder
#	When the estimator deletes folder 
#	Then the folder is not present in the folders structure
#
#  Examples:
#		| regionIndustry |
##		| CAElec         |
##       | CAMech         |
##		| CHElec         |
##		| CHMech         |
##		| UKElec         |
##		| UKMech         |
#		| USElec         |
##		| USMech         |
#
#Scenario: Cancel delete folder in the structure
#	Given the estimator for <regionIndustry> has logged in
#	And the assemblies page has loaded
#    And the estimator adds a folder
#    And the estimator selects folder
#	When the estimator cancel deleting folder 
#	Then the folder is present in the folders structure
#
#  Examples:
#		| regionIndustry |
##		| CAElec         |
##       | CAMech         |
##		| CHElec         |
##		| CHMech         |
##		| UKElec         |
##		| UKMech         |
#		| USElec         |
##		| USMech         |
