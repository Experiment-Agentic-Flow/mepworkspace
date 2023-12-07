Feature: EditAssembly
	Editing an assembly


Scenario: Edit an assembly by changing the qty of the item
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  And the estimator enters a name for the assembly
  And the estimator adds an item
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator changes the quantity of the existing item 
  And the estimator clicks on save button
  And the estimator clicks on close button
  Then the edited assembly is saved successfully
  And the estimator opens the assembly
  And the quantity is correct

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

 
Scenario: Edit an assembly by changing the name of the assembly
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  And the estimator enters a name for the assembly
  And the estimator adds an item
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator selects an assembly
  And the estimator opens the assembly clicking the edit button
  When the estimator changes the name of the assembly
  And the estimator clicks on save button
  And the estimator clicks on close button
  Then the assembly is saved successfully with the new name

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


Scenario: Edit an assembly by adding a new item
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  And the estimator enters a name for the assembly
  And the estimator adds an item
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator adds an item
  And the estimator clicks on save button
  And the estimator clicks on close button
  Then the edited assembly is saved successfully
  And the estimator opens the assembly
  And the count of items is correct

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



Scenario: Edit an assembly by deleting an item
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  And the estimator enters a name for the assembly
  And the estimator adds an item
  And the estimator adds an item
  And the estimator adds an item
  And the estimator clicks on save button
  And the estimator clicks on close button
  And the estimator opens the assembly
  When the estimator deletes the item
  And the estimator clicks on save button
  And the estimator clicks on close button
  Then the edited assembly is saved successfully
  And the estimator opens the assembly
  And the count of items is correct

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
