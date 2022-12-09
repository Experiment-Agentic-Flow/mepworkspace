Feature: EditItemNetPrice
	Edit item net price tests

Scenario: Edit net price - custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates a custom item
	And the estimator navigates to Summary
    When the estimator changes net price for the custom item
	Then the dm,total price on grid and total price on the footer for the custom item is correct

	Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec          |
        #| USMech         |

Scenario: Edit net price - DB content source
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for content
	And the estimator takes off the content
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the content search item
	Then the net price,total price on grid and total price on the footer for the content search item is correct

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

Scenario: Edit net price - Assembly
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for assembly
	And the estimator takes off the assembly content
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the assembly item
	Then the net price,total price on grid and total price on the footer for the assembly item is correct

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
