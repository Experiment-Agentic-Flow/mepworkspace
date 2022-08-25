@ignore
Feature: SendQuote
	Send quote tests

Scenario: Send quote - sender email address, email subject, email body 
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
	When the estimator sends the quote
	Then the quote request received by the supplier has correct sender email address
  And the quote request received by the supplier has correct subject
  And the quote request received by the supplier has correct email body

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

Scenario: Send quote - email attachment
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
	When the estimator sends the quote
	Then default attachment of the quote request has correct columns
  And default attachment of the quote request has correct values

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

Scenario: Send quote for assembly - sender email address, email subject, email body 
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator searches for content
	And the estimator takes off the content
  And the estimator navigates to Summary
	When the estimator sends the quote
	Then the quote request received by the supplier has correct sender email address
  And the quote request received by the supplier has correct subject
  And the quote request received by the supplier has correct email body

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |

Scenario: Send quote for assembly - email attachment
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	And the estimator has selected to continue without drawing
  And the estimator searches for content
	And the estimator takes off the content
  And the estimator navigates to Summary
	When the estimator sends the quote
	Then default attachment of the quote request has correct columns
  And default attachment of the quote request has correct values

	Examples:
		| regionIndustry |
		| CAElec         |
		| USElec         |





