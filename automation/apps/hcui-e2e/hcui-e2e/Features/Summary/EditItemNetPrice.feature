Feature: EditItemNetPrice
	Edit item net price tests

Scenario: Edit net price - custom item
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator creates and commits custom items with following data:
		| itemDescription | catalogueNumber | itemIs      | quantity | sizeOne | sizeTwo | sizeThree | itemType  | manufacturer  | price | priceLaborUnit | labor |
		| CustomItem1     | Cat123          | LengthBased | 3.33     | 1       | 2       | 3         | Cable     | Manufacturer1 | 9.99  | 1              | 2.250 |
		| CustomItem2     | Cat456          | CountBased  | 100      | 1/4     | 2/3     |           | Connector | Manufacturer2 | 4.44  | 1              | 9.999 |
	And the estimator navigates to Summary
	When the estimator changes net price for the item
	Then the discount multiplier for the custom item is correct
	And the total price for the custom item is correct
  And the total price on the footer for the custom item of the summary page is correct

	Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
   #| USMech         |
Scenario: Edit net price - DB content source
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for content
	And the estimator takes off the content
	And the estimator navigates to Summary
	When the estimator changes net price for the item
 #   And the estimator edits discount multiplier for the item
 #   And the estimator edits labor for the item
	 Then the discount multiplier for the item is correct
 #   And the net price for the item is correct
	 And the total price for the item is correct
     And the total price on the footer of the page is correct
 #   And the total labor for the item is correct
 #   And the total labor on the footer of the page is correct

	Examples:
		| regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
    #| USMech         |
Scenario: Edit net price - Assembly
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
	And the estimator searches for assembly
	And the estimator takes off the assembly content
	And the estimator navigates to Summary
	When the estimator changes net price for the item
	Then the discount multiplier for the assembly item is correct
	And the total price after editing net price for the assembly item is correct
	And the total price after editing net price on the assembly footer of the page is correct

	Examples:
    | regionIndustry |
		#| CAElec         |
		#| CAMech         |
		#| CHElec         |
		#| CHMech         |
		#| UKElec         |
		#| UKMech         |
		| USElec         |
    #| USMech         |
