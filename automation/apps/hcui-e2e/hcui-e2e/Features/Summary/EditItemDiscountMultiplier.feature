@ignore
Feature: EditItemDicsountMultiplier
	Edit item discount multiplier tests

Scenario: Edit discount multiplier - boundary values
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the estimator navigates to Summary
	When the estimator enters following value in the discount multiplier column
    | DiscountMultiplier |
    | -1                 |
	Then An error message is displayed
    | ErrorMessage                                                    |
    | Discount multiplier must be a number greater than or equal to 0 |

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

Scenario: Edit discount multiplier - custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the item
	Then the discount multiplier for the item is correct
	And the total price for the item is correct
	And the total price on the footer of the page is correct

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

Scenario: Edit discount multiplier - DB content Trade Service, Luckins, IGH
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for content
	And the estimator takes off the content
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the item
	Then the discount multiplier for the item is correct
	And the total price for the item is correct
	And the total price on the footer of the page is correct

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

Scenario: Edit discount multiplier - Assembly
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for assembly
	And the estimator takes off the content
	And the estimator navigates to Summary
	When the estimator edits discount multiplier for the item
	Then the discount multiplier for the item is correct
	And the total price for the item is correct
	And the total price on the footer of the page is correct

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |
