Feature: Navigate to Closeout
	Happy path workflow to Closeout

Scenario: Navigate to Closeout
	Given the estimator for <regionIndustry> has logged in
	And the estimator has created an estimate in a project
	When the estimator clicks on Closeout link
	Then closeout page is displayed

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

Scenario:Add Rental Equipment in Closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Closeout Rental Equipment 
  When the estimator adds a new Rental Equipment
  Then the footer is updated to show the total price
  And Final Pricing page shows the Rental Equipment details

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Edit a Rental Equipment item 
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Closeout Rental Equipment
  When the estimator edits an item within the grid
  Then the footer should show the new edited total price
  And Final Pricing page shows the edited Rental Equipment price

 Examples:
  | regionIndustry |
  | USElec         |

Scenario: Delete an item from Rental Equipment grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator navigates to Closeout Rental Equipment
  When the estimator clicks the delete icon for an item 
  Then the item should be deleted from grid with footer price updated
  And deleted item price should not be shown in the Final Pricing page 

   Examples:
  | regionIndustry |
  | USElec         |

Scenario: Final Pricing returns back to Rental Equipment page
 Given the estimator for <regionIndustry> has logged in
 And the estimator navigates to Final Pricing page 
 When the estimator clicks view text within the Rental Equipment section
 Then navigate back to the Rental Equipment page 

  Examples:
  | regionIndustry |
  | USElec         |
