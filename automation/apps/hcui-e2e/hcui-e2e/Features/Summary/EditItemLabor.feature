@ignore
Feature: EditItemLabor
	Edit item labor tests

Scenario: Edit labor - boundary values
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the estimator navigates to Summary
	When the estimator enters following value in the labor column
    | Labor |
    | -1    |
	Then An error message is displayed
    | ErrorMessage                             |
    | Labour must be a value of 0.0 or greater |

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

Scenario: Edit labor - custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	And the estimator navigates to Summary
	When the estimator edits labor for the item
	Then the discount multiplier for the item is correct
	And the total labor for the item is correct
	And the total labor on the footer of the page is correct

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

Scenario: Edit labor - DB content Trade Service, Luckins, IGH
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for content
	And the estimator takes off the content
	And the estimator navigates to Summary
	When the estimator edits labor for the item
	Then the discount multiplier for the item is correct
	And the total labor for the item is correct
	And the total labor on the footer of the page is correct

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

Scenario: Edit labor - Assembly
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for assembly
	And the estimator takes off the content
	And the estimator navigates to Summary
	When the estimator edits labor for the item
	Then the labor for the item is correct
	And the total labor for the item is correct
	And the total labor on the footer of the page is correct

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |
