Feature: AddCalculatedCrewRate

@Ignore
Scenario: Add calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff a searched item
  And the user navigates to closeout
	When the user reviews direct labor
  And the user adds a calculated crew rate
	Then the totals should be calculated correctly

    Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |

@Ignore
Scenario: Add takeoff and calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff a searched item and adds a calculated crew rate
  And the user reviews direct labor
	When the user takeoff a searched item and adds a calculated crew rate
	Then the totals should be calculated correctly

    Examples:
		| regionIndustry |
		| CAElec         |
		| CAMech         |
		| CHElec         |
		| CHMech         |
		| UKElec         |
		| UKMech         |
		| USElec         |
		| USMech         |
