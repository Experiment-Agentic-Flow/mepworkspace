Feature: CreateAssembly
	Creating a new assembly

@p1 @beethoven
Scenario: Create New Assembly
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  And the estimator enters a name for the assembly
  And the estimator adds an item
  When the estimator clicks on save button
  And the estimator clicks on close button
  Then the assembly is saved successfully

 Examples:
		| regionIndustry |
		| USPro          |


Scenario: Cancel Create New Assembly - Stay Option
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  When the estimatior clicks on stay button
  Then the estimator remains with the assembly opened

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Cancel Create New Assembly - Leave Option
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  When the estimatior clicks on leave button
  Then the estimator cancels creation of the assembly

  Examples:
		| regionIndustry |
		| USPro          |

Scenario: Cancel Create New Assembly - 'X' Option
  Given the estimator for <regionIndustry> has logged in
  And the assemblies page has loaded
  And the estimator adds a folder
  And the estimator clicks on create assembly button
  When the estimatior clicks on x button
  Then the estimator remains with the assembly opened

  Examples:
		| regionIndustry |
		| USPro          |
