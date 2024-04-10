Feature: General Expenses

	Tests to verify Closeout- General Expenses

  Scenario:Add General Expenses in Closeout
  Given the estimator for <regionIndustry> has logged in
  When the estimator adds a new general expenses
  Then the general expenses footer is updated to show the total price
  And Final Pricing page shows the general expenses details

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Edit a General Expenses item 
  Given the estimator for <regionIndustry> has logged in
  When the estimator edits an item within the general expenses page 
  Then the general expenses footer should show the new edited total price
  And Final Pricing page shows the edited general expenses price

 Examples:
  | regionIndustry |
  | USElec         |

Scenario: Delete an item from General Expenses grid
  Given the estimator for <regionIndustry> has logged in
  When the estimator clicks the delete icon for a general expenses item 
  Then the general expenses item should be deleted from grid with footer price updated
  And general expenses deleted item price should not be shown in the Final Pricing page 

   Examples:
  | regionIndustry |
  | USElec         |

Scenario: Final Pricing returns back to General Expenses page
 Given the estimator for <regionIndustry> has logged in
 When the estimator navigates to Final Pricing page 
 And the estimator clicks view text within the general expenses section
 Then navigate back to the general expenses page 

  Examples:
  | regionIndustry |
  | USElec         |

