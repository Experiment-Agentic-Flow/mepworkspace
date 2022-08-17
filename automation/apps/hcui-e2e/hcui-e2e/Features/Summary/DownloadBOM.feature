@ignore
Feature: Download BOM
	Download BOM tests

Scenario: Download BOM - Number of rows and columns, column headings
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  And the estimator searches for content
	And the estimator takes off the content
  And the estimator navigates to Summary
	When the estimator downloads the BOM
	Then correct number of rows are displayed in the downloaded BOM
  And correct number of columns are displayed in the downloaded BOM
  And column headings are correct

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

Scenario: Download BOM - Column and values mapping
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  And the estimator searches for content
	And the estimator takes off the content
  And the estimator navigates to Summary
	When the estimator downloads the BOM
	Then each column and row displays correct values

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

Scenario: Download BOM with assembly - Number of rows and columns, column headings
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  And the estimator searches for content
	And the estimator takes off the content
  And the estimator navigates to Summary
	When the estimator downloads the BOM
	Then correct number of rows are displayed in the downloaded BOM
  And correct number of columns are displayed in the downloaded BOM
  And column headings are correct

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |

Scenario: Download BOM with assembly- Column and values mapping
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits a custom item with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  And the estimator searches for content
	And the estimator takes off the content
  And the estimator navigates to Summary
	When the estimator downloads the BOM
	Then each column and row displays correct values

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |


