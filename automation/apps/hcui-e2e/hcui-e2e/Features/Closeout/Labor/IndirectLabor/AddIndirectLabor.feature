Feature: AddIndirectLabor

@Ignore
Scenario: Add values for an existing indirect labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user navigates to closeout labor page
	When the user adds values for general foreman in indirect labor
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
Scenario: Add new indirect labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user navigates to closeout labor page
	When the user adds values for a new indirect labor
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
