Feature: WBSSummaryFeature
	Group by WBS in summary

@Ignore
Scenario: Summary - Group by WBS
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator creates and commits a custom item with WBS
		| itemDescription | catalogueNumber | itemIs      | quantity | WBS     | sizeOne | sizeTwo | sizeThree | itemType | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | Floor1  | 1       | 2       | 3         | Cable    | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | Floor2 | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  When the estimator navigates to summary and group based on WBS
  Then Item is grouped based on WBS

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
