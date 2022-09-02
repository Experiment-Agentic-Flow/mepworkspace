@ignore
Feature: Styles Management Stage Testing

@ignore
Scenario: Verify Styles Table overview
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	Then Styles Table displays
  And shows correct columns
  And there is a Search box in the toolbar
	And there is a Delete icon in the toolbar 
	And there is an Edit icon in the toolbar
	And there is a Create Stye button in the toolbar
	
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


@ignore
Scenario: Verify Styles Table default style
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	Then there is a style named Default
  And the style has default properties
  	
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


@ignore
Scenario: Verify Styles Table default style cannot be edited/deleted
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator selects the Default style
	Then the Delete icon is disabled
	And the Edit icon is disabled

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


@ignore
Scenario: Verify empty Search box contains placeholder text
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the Search box is empty
	Then placeholder text is displayed that reads "Search"
   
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


@ignore
Scenario: Verify Delete icon tooltip
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator hovers over the delete icon
	Then a rollover/tooltip is displayed with the text "Delete"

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
 

@ignore
Scenario: Verify Edit icon tooltip
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator hovers over the edit icon
	Then a rollover/tooltip is displayed with the text "Edit"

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


@ignore
Scenario: Verify Create Style dialogue
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	Then the Create Style dialogue is displayed
 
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


@ignore
Scenario: Verify Create Style dialogue mandatory fields
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And clicks the Create button
	Then a red warning message is displayed under the Name field with the text "Name is required"
	And a red warning message is displayed under the Point Style field with the text "Point Style is required"
	And a red warning message is displayed under the Line Pattern field with the text "Line Pattern is required"
	And the Create Style dialog is not closed
 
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


@ignore
Scenario: Verify Create Style Cancel button
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And clicks the Cancel button
	Then the Create Style dialog is closed
	 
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


@ignore
Scenario: Verify Create Style 
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters valid data
  And clicks the Create button
  Then the style is created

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


@ignore
Scenario: Verify Create Style - Name must be unique
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters valid data
  And enters a Name that is not unique
  And clicks the Create button
  Then a red warning message is displayed under the Name field with the text "Please enter a unique style name"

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


@ignore
Scenario: Verify Style boundary values - point size upper limit
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters the value 201 in the point size
  Then a red warning message is displayed under the Point Size field with the text "Point Size must be a number between 1 and 200"
    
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


@ignore
Scenario: Verify Style boundary values - point size lower limit
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters the value -1 in the point size
  And clicks the Create button
  Then a red warning message is displayed under the Point Size field with the text "Point Size must be a number between 1 and 200"
    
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


@ignore
Scenario: Verify Style boundary values - stroke width upper limit
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters the value 51 in the stroke width
  Then a red warning message is displayed under the Stroke Width field with the text "Stroke Width must be a number between 1 and 50"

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


@ignore
Scenario: Verify Style boundary values - stroke width lower limit
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters the value -1 in the stroke width
  And clicks the Create button
  Then a red warning message is displayed under the Stroke Width field with the text "Stroke Width must be a number between 1 and 50"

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


@ignore
Scenario: Verify Style boundary values - highlighter width upper limit
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters the value 51 in the highlighter width
  Then a red warning message is displayed under the Highlighter Width field with the text "Highlighter Width must be a number between 1 and 50"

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


@ignore
Scenario: Verify Style boundary values - highlighter width lower limit
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator clicks the Create Style button
	And enters the value -1 in the highlighter width
  And clicks the Create button
  Then a red warning message is displayed under the Highlighter Width field with the text "Highlighter Width must be a number between 1 and 50"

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


@ignore
Scenario: Verify Edit Style 
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator edits a style
	Then the style is edited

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


@ignore
Scenario: Verify Delete Style - Delete
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator selects a style that is not the default style
  And clicks the Delete icon
  And clicks the Yes, Delete button in the prompt
	Then the style is deleted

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


@ignore
Scenario: Verify Delete Style - Cancel
	Given the estimator for <regionIndustry> has logged in
	And navigates to the Styles table
	When the estimator selects a style that is not the default style
  And clicks the Delete icon
  And clicks the Cancel button in the prompt
	Then the style is not deleted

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

