Feature: CreateAssembly
	Creating a new assembly

@Ignore
Scenario: Create New Assembly
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  And the estimator adds an item
  And the estimator enters a name for the assembly
  When the estimator clicks on save button
  And the estimator clicks on close button
  Then the assembly is saved successfully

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
