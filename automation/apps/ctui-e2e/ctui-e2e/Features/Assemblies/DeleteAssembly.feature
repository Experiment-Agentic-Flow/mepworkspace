#Feature: DeleteAssembly
#
#Delete Assembly
#
#Scenario: Delete Assembly
#  Given the estimator for <regionIndustry> has logged in
#  And the assemblies page has loaded
#  And the estimator adds a folder
#  And the estimator clicks on create assembly button
#  And the estimator adds an item
#  And the estimator enters a name for the assembly
#  And the estimator clicks on save button
#  And the estimator clicks on close button
#  And the estimator selects an assembly
#  When the estimator clicks on delete button
#  Then the assembly is deleted
#
# Examples:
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
#Scenario: Cancel Delete Assembly
#  Given the estimator for <regionIndustry> has logged in
#  And the assemblies page has loaded
#  And the estimator adds a folder
#  And the estimator clicks on create assembly button
#  And the estimator adds an item
#  And the estimator enters a name for the assembly
#  And the estimator clicks on save button
#  And the estimator clicks on close button
#  And the estimator selects an assembly
#  When the estimator cancel deleting assembly
#  Then the assembly is not deleted
#
# Examples:
#		| regionIndustry |
##		| CAElec         |
##       | CAMech         |
##		| CHElec         |
##		| CHMech         |
##		| UKElec         |
##		| UKMech         |
#		| USElec         |
##		| USMech         |
