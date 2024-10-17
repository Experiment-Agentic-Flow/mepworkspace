#Feature: AddFolder
#
#Scenario: Add folder in the structure
#	Given the estimator for <regionIndustry> has logged in
#	And the assemblies page has loaded
#	When the estimator adds a folder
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
#
#
#Scenario: Cancel adding folder in the structure
#	Given the estimator for <regionIndustry> has logged in
#	And the assemblies page has loaded
#	When the estimator cancel adding a folder 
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
#Scenario: Create top folder in the structure
#  Given the estimator for <regionIndustry> has logged in
#  And the assemblies page has loaded
#  And the estimator adds a folder
#  And the estimator selects a folder
#  When the estimator adds a top folder
#  Then the top folder is present in the folders structure 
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
#Scenario: Create sub-folder in the structure
#  Given the estimator for <regionIndustry> has logged in
#  And the assemblies page has loaded
#  And the estimator adds a folder
#  And the estimator selects a folder
#  When the estimator adds a subfolder
#  Then the subfolder is present in the structure
#
#   Examples:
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
#Scenario: Create folder with a name that is not unique
#  Given the estimator for <regionIndustry> has logged in
#  And the assemblies page has loaded
#  And the estimator adds a folder not unique 
#  When the estimator adds a folder not unique
#  Then the folder is not added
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
