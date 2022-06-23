@ignore
Feature: EditItemNetPrice
	Edit item net price tests

Scenario: Edit net price - boundary values - below minimum value
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the user navigates to Summary
	When the user enters following value in the net price column
    | NetPrice |
    | -1       |
	Then An error message is displayed
    | ErrorMessage                                |
    | Net price must be between 0.00 and 99999.00 |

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

Scenario: Edit net price - boundary values - above maximum value
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the user navigates to Summary
	When the user enters following value in the net price column
    | NetPrice |
    | 100000   |
	Then An error message is displayed
    | ErrorMessage                                |
    | Net price must be between 0.00 and 99999.00 |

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

Scenario: Edit net price - custom item
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the user navigates to Summary
	When the user edits net price for the item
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

Scenario: Edit net price - DB content Trade Service, Luckins, IGH
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the user searches for content
	And the user takes off the content
	And the user navigates to Summary
	When the user edits net price for the item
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

Scenario: Edit net price - Assembly
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the user searches for assembly
	And the user takes off the content
	And the user navigates to Summary
	When the user edits net price for the item
	Then the net price for the item is correct
	And the total price for the item is correct
	And the total price on the footer of the page is correct

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |
