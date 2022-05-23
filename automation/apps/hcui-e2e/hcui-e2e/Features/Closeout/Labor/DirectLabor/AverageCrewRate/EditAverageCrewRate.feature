Feature: EditAverageCrewRate

@Ignore
Scenario: Edit average crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff a searched item and adds an average crew rate
  And the user reviews direct labor
	When the user edits an average crew rate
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
Scenario: Edit takeoff and average crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff a searched item and adds an average crew rate
	When the user edits labor hours in summary
  And the user edits an average crew rate
  And the user reviews direct labor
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
Scenario: Edit by adding a new average crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff a searched item and adds an average crew rate
  And the user reviews direct labor
	When the user adds an average crew rate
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


