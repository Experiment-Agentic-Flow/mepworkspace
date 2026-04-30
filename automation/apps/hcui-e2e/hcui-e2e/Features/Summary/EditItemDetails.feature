Feature: EditItemDetails
	Edit item Details

@p1 @quantum
Scenario: Edit net price - DB content source
	Given the estimator for <regionIndustry> has logged in
	And the estimator navigate to summary page after takeoff a count based Trade Service item in Fullscreen Takeoff
	When the estimator edits net price for the content search item
  Then the correct Summary grid data and footer Price shown after editing net price for a count based trade service item

	Examples:
		| regionIndustry |
    | USElec         |

@p1 @quantum
Scenario: Edit Discount Multiplier - DB content source
	Given the estimator for <regionIndustry> has logged in
	And the estimator navigate to summary page after takeoff a count based Trade Service item in Fullscreen Takeoff
	When the estimator edits discount multiplier for the content search item
	Then the correct Summary grid data and footer Price shown after editing discount multiplier for a count based trade service item

	Examples:
		| regionIndustry |
    | USElec         |

@p1 @quantum
Scenario: Edit Labor value - DB content source
	Given the estimator for <regionIndustry> has logged in
	And the estimator navigate to summary page after takeoff a count based Trade Service item in Fullscreen Takeoff
  When the estimator edits labor for the content search item
 Then the correct Summary grid data and footer labor shown after editing labor for a count based trade service item

	Examples:
		| regionIndustry |
    | USElec         |
