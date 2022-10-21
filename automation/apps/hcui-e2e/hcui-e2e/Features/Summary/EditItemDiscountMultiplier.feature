Feature: EditItemDicsountMultiplier
	Edit item discount multiplier tests

Scenario: Edit discount multiplier - custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits custom items with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the item
	Then the net price for the custom item is correct
	And the total price after editing dm for the custom item is correct
	And the total price after editing dm on the footer for the custom item of the summary page is correct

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
	When the estimator edits discount multiplier for the item
	Then the net price for the item is correct
	And the total price after editing dm for the item is correct
	And the total price after editing dm on the footer of the page is correct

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
	When the estimator edits discount multiplier for the item
	Then the net price for the assembly item is correct
	And the total price for the assembly item is correct
	And the total price on the assembly footer of the page is correct

	Examples:
		| regionIndustry |
		| USElec         |
