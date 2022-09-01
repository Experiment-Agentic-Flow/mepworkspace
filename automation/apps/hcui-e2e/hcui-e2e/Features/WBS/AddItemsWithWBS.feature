Feature: AddItemsWithWBS
	Add items with WBS tags

@Ignore
Scenario: Create an item with WBS
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the estimator creates and commits a custom item with WBS
		| itemDescription | catalogueNumber | itemIs      | quantity | WBS     | sizeOne | sizeTwo | sizeThree | itemType | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | Floor1  | 1       | 2       | 3         | Cable    | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | Floor2 | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  Then Line item is created with WBS values associated to it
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


@Ignore
Scenario: WBS values are retained in the slider across different takeoff
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the estimator creates and commits a custom item with WBS
		| itemDescription | catalogueNumber | itemIs      | quantity | WBS     | sizeOne | sizeTwo | sizeThree | itemType | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | Floor1  | 1       | 2       | 3         | Cable    | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | Floor2 | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  Then WBS values are retained in the sliders across different takeoff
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

@Ignore
Scenario: WBS values are not retained in the slider when coming back to estimates
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  When the estimator creates and commits a custom item with WBS
		| itemDescription | catalogueNumber | itemIs      | quantity | WBS     | sizeOne | sizeTwo | sizeThree | itemType | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | Floor1  | 1       | 2       | 3         | Cable    | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | Floor2 | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  And the estimator clicks on estimates link and open the estimate again
  Then WBS values are not retained in the sliders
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
