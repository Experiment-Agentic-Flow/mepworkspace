Feature: EditItemNetPrice
	Edit item net price tests

Scenario: Edit net price - custom item
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits custom items with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
    | CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  And the user navigates to Summary
	When the user changes net price for the item 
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

Scenario: Edit net price - DB content source
	Given the user for <regionIndustry> has logged in
	And the user has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the user searches for content
	And the user takes off the content
	And the user navigates to Summary
	When the user changes net price for the item 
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

