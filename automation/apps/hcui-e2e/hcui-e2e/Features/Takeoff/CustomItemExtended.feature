Feature: CustomItemExtended
	 Custom Item Extended Functionality

@Ignore
Scenario: Estimator edits custom item values
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator creates and commits a custom item with following data:
  	| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| EditCustomItem1 | EditCat123      | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
	When the estimator edits custom item values with following data:
	  | itemDescription | catalogueNumber | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price  | priceLaborUnit | labor |
		| EditCustomItem2 | EditCat456      | 3.5     | 2       | 6         | Tray      | Manufacturer2 | 12.66  | 1              | 5.625 |
	Then the custom item values are updated in custom items page
  And the custom item values are updated in audit trail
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
Scenario: Estimator deletes custom item 
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator creates and commits a custom item with following data:
  	| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| DeleteCustomItem1 | DelCat123      | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
	When the estimator navigates to audit trail
  And the estimator selects the custom item and click on delete icon
  | itemDescription   | 
	| DeleteCustomItem1 |
	Then the custom item is deleted from audit trail
  And the custom item is deleted in custom items page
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
Scenario: Estimator retakeoff custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator creates and commits a custom item with following data:
  	| itemDescription    | catalogueNumber    | itemIs     | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| TakeoffCustomItem1 | TakeoffCat123      | CountBased | 5        | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
	When the estimator selects a custom item and click on takeoff button
  And the estimator enters quantity and click on commit button
	  | itemDesacription   | quantity |
	  | TakeoffCustomItem1 | 7        | 
	Then the custom item is committed again in audit trail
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
