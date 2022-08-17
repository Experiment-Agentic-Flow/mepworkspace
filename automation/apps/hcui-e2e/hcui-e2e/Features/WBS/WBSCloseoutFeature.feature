Feature: WBSCloseoutFeature
	Closeout - Labour - WBS breakdown

@Ignore
Scenario: WBS breakdown factoring
	Given the estimator for <regionIndustry> has logged in
  And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator creates and commits a custom item with WBS
		| itemDescription | catalogueNumber | itemIs      | quantity | WBS     | sizeOne | sizeTwo | sizeThree | itemType | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | Floor1  | 1       | 2       | 3         | Cable    | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | Floor2 | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
  When the estimator navigates to closeout labout breakdown factoring and add wbs breakdown
  Then Should able to factor by each tag used in the selected WBS category
  And Calculations should work properly 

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
