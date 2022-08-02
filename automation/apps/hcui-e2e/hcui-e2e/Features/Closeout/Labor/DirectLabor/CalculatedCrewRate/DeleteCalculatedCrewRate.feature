Feature: DeleteCalculatedCrewRate

@Ignore
Scenario: Make cost zero for calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff searched item and adds calculated crew rate
  And the user reviews direct labor
	When the user change cost to zero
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
Scenario: Delete takeoff and check calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff searched item and adds calculated crew rate
	When the user deletes a takeoff item
  And the user reviews direct labor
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
