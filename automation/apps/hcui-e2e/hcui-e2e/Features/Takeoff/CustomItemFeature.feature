Feature: CustomItem
	Create and commit custom item tests

Scenario: Estimator creates and commits custom items
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	When the estimator creates and commits custom items with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 10             | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 20             | 9.999 |
	Then the custom item is created
  	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |

Scenario: Estimator cancels create and commit custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator has Create and Commit Custom Item slider open
	When the estimator cancels the creation of custom item
	Then the custom item slider is closed 

 	Examples:
		| regionIndustry |
#		| CAElec         |
#   | CAMech         |
#		| CHElec         |
#		| CHMech         |
#		| UKElec         |
#		| UKMech         |
		| USElec         |
#		| USMech         |
