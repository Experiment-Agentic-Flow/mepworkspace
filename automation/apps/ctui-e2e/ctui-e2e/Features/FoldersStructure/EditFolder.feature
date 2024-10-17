#Feature: EditFolder
#
#
#Scenario: Edit folder in the structure
#	Given the estimator for <regionIndustry> has logged in
#	And the assemblies page has loaded
#    And the estimator adds a folder
#    And the estimator selects a folder
#	When the estimator edits folder name
#	Then the edited folder is present in the folders structure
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
#
#Scenario: Cancel edit folder in the structure
#	Given the estimator for <regionIndustry> has logged in
#	And the assemblies page has loaded
#    And the estimator adds a folder
#    And the estimator selects a folder
#    When the estimator cancel editing folder name
#	Then the edited folder is not present in the folders structure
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
