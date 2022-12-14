Feature: CreateAssembly
	Creating a new assembly

@Ignore
Scenario: Create New Assembly
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator click on create assembly button
  And the estimator adds an item
  And the estimator enter a name for the assmebly
  When the estimator clicks on save button
  Then the new assembly is created succesfully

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
