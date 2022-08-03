Feature: DeleteIndirectLabor

@Ignore
Scenario: Delete an existing indirect labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user navigates to closeout labor page
  And the user adds values for general foreman in indirect labor
	When the user deletes indirect labor
	Then the totals should be calculated correctly

  Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		#| USMech         |

@Ignore
Scenario: Delete newly added indirect labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user navigates to closeout labor page
  And the user adds values for general foreman in indirect labor
  And the user adds values for a new indirect labor
	When the user deletes indirect labor
	Then the totals should be calculated correctly

  Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		#| USMech         |

@Ignore
Scenario: Delete takeoff and check indirect labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff searched item
  And the user navigates to closeout labor page
  And the user adds values for general foreman in indirect labor
	When the user deletes a takeoff item
	Then the totals should be calculated correctly

  Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
		#| USMech         |
