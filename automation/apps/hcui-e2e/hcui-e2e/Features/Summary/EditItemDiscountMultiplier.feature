Feature: EditItemDicsountMultiplier
	Edit item discount multiplier tests

Scenario: Edit discount multiplier - custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates a custom item
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the custom item
	Then the net price,total price on grid and total price on the footer for the custom item is correct

	Examples:
		| regionIndustry |
		| USElec         |

Scenario: Edit discount multiplier - DB content Trade Service, Luckins, IGH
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
		| USElec         |

Scenario: Edit discount multiplier - Assembly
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
		| USElec         |
