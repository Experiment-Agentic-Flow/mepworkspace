Feature: EditCalculatedCrewRate

@Ignore
Scenario: Edit calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff searched item and adds calculated crew rate
  And the user reviews direct labor
	When the user edits calculated crew rate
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
Scenario: Edit takeoff and calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff searched item and adds calculated crew rate
	When the user edits labor hours in summary
  And the user edits calculated crew rate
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

@Ignore
Scenario: Edit by adding a new calculated crew rate in direct labor
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate without drawing in a project
  And the user takeoff searched item and adds calculated crew rate
  And the user reviews direct labor
	When the user adds calculated crew rate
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
