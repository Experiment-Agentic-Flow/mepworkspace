Feature: EditAssembly
	Editing an assembly

@Ignore
Scenario: Edit an assembly by changing the qty of the item
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator click on create assembly button
  And the estimator adds an item
  And the estimator enter a name for the assmebly
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator changes the quantity of the existing item 
  And the estimator clicks on save button
  Then the estimator edits the assembly succesfully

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
Scenario: Edit an assembly by changing the name of the assembly
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator click on create assembly button
  And the estimator adds an item
  And the estimator enter a name for the assmebly
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator changes the name of the assembly
  And the estimator clicks on save button
  Then the estimator edits the assembly succesfully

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
Scenario: Edit an assembly by adding a new item
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator click on create assembly button
  And the estimator adds an item
  And the estimator enter a name for the assmebly
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator adds an item
  And the estimator clicks on save button
  Then the estimator edits the assembly succesfully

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
Scenario: Edit an assembly by deleting an item
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator click on create assembly button
  And the estimator adds an item
  And the estimator enter a name for the assmebly
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator deletes the item
  And the estimator clicks on save button
  Then the estimator edits the assembly succesfully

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
