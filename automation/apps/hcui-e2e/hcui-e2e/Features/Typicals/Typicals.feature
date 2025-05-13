
Feature: Typicals

Tests to verify typicals functionality in full screen estimate

Scenario:Items are displayed correctly in Create Typical dialog
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator select items and open create typical dialog
  Then selected items should be displayed correctly in create typical items grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Items are displayed correctly in Edit Typical dialog
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  And the estimator creates typical with name
  When the estimator select a typical and open edit typical dialog
  Then selected items should be displayed correctly in edit typical items grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Delete Item from Typicals Item Grid - Item deleted from Typical Item grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator deletes an item from typical item grid
  Then deleted item should not be displayed in typical item grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Delete Item from Typicals Item Grid - Item available in audit trail grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator deletes an item from typical item grid and creates typical
  Then deleted item should be displayed in audit trail grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical assigning quantity to the company wbs tag
  Given the estimator for <regionIndustry> has logged in
  And the estimator adds company wbs tag and creates an estimate with items in full screen
  When the estimator creates a typical
  Then created typical should be displayed in audit trail grid
  And items added to typicals with quantity for company wbs tag doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical assigning quantity to the estimate wbs tag 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with wbs tag and items in full screen 
  When the estimator creates a typical 
  Then created typical should be displayed in audit trail grid
  And items added to typicals should not be displayed in Audit Trail grid
  And items added to typicals exist in estimate items grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Add Item to existing Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with items and typical 
  When the estimator adds an item to existing typical
  Then typical should be updated in audit trail grid
  And items added to typicals doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Delete Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate
  When the estimator deletes a typical
  Then deleted typical should not be displayed in audit trail grid
  And deleted item not exist in estimate items grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Edit Typicals - Change name,delete item and update quantity for same wbs category and tag
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate
  When the estimator edits a typical
  Then edited typical values should be updated in audit trail grid
  And edited typical values should be displayed correct in edit typical dialog
    
Examples:
  | regionIndustry |
  | USPro          |

Scenario:Edit Typicals - Set quantities of all wbs tags to 0
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate
  When the estimator sets the quantity of wbs tags to zero
  Then the count and total should be updated in audit trail grid
  And edited quantity should be displayed correctly in edit typical dialog
    
Examples:
  | regionIndustry |
  | USPro          |

Scenario:Edit Typicals - Delete all item from items grid
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate
  When the estimator deletes all items from items grid
  Then the count price labor and total should be updated in audit trail grid
  And items should be deleted from edit typical dialog
  And deleted item not exist in estimate items grid
    
Examples:
  | regionIndustry |
  | USPro          |

Scenario:Edit Typicals - Change name,delete item and update quantity for different wbs category and tag
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate,different category wbs tags,items and typical in full screen
  When the estimator edits a typical assigning quantity to different wbs category tag
  Then edited typical values should be updated in audit trail grid
  And edited wbs category and quantity should be displayed correctly in edit typical dialog
    
Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical with count only length only assembly items
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with wbs,count only length only assembly items in full screen 
  When the estimator creates a typical with count only length only assembly items
  Then created typical with count only length only assembly item should be displayed in audit trail grid
  And items added to typicals doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical with count only and LnC assembly items
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with wbs,count only lnc assembly items in full screen 
  When the estimator creates a typical with count only lnc assembly items
  Then created typical with count only lnc assembly item should be displayed in audit trail grid
  And items added to typicals doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical with length only and LnC assembly items
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with wbs,length only lnc assembly items in full screen 
  When the estimator creates a typical with length only lnc assembly items
  Then created typical with length only lnc assembly item should be displayed in audit trail grid
  And items added to typicals doesn't exist in Audit Trail grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Add Assembly Item to existing Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical with assembly items in full screen 
  When the estimator adds assembly item to existing typical
  Then typical added with assembly should be updated in audit trail grid
  And assembly added to typicals doesn't exist in Audit Trail grid
  And assembly items added to typicals exist in Summary grid
  And area workbreakdown values are displayed correctly

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical without assigning wbs quantity and verify work breakdown in closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with library items
  And the estimator creates typical with name and wbs category
  When the estimator adds area breakdown in closeout breakdown factoring page
  Then No Data should be displayed in the workbreakdown

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical assigning wbs quantity and verify work breakdown in closeout
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical with library items in an estimate
  When the estimator adds area breakdown in closeout breakdown factoring page
  Then area workbreakdown values should be displayed correctly

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical assigning wbs quantity and verify Typical in Summary page
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical with library items in an estimate
  When the estimator navigates to Summary
  Then items added to typicals exist in Summary grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Create Typical without assigning wbs quantity and verify Typical in Summary page
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an estimate with library items
  And the estimator creates typical with name and wbs category
  When the estimator navigates to Summary
  Then items added to typicals does not exist in Summary grid

Examples:
  | regionIndustry |
  | USPro          |

Scenario:Change values of typical line items in Summary page
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate
  When the estimator navigates to summary page and changes values of typical line items
  Then the price in audit trail should be updated after changing the values in Summary page
  And the price in Typical dialog should be updated after changing the values in Summary page
 
  Examples:
  | regionIndustry |
  | USPro          |

Scenario: Edit estimate items of typicals in Estimate items tab
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical in an estimate
  When the estimator edits typicals estimate item in Estimate items tab
  Then the typicals estimate item values should be updated in Typical dialog
  And the edited typical estimate item values should be updated in Audit trail grid
  And the typicals estimate item values should be updated in Summary grid

  Examples:
  | regionIndustry |
  | USPro          |

Scenario: Verify adding work breakdown factor for typical items in closeout 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical with library items in an estimate
  And the estimator adds area breakdown in closeout breakdown factoring page
  When the estimator edits work breakdown factor in closeout
  Then area workbreakdown values and the total labor hours in final pricing should be updated
   
  Examples:
  | regionIndustry |
  | USPro          |

Scenario: Verify deleting work breakdown factor for typical items in closeout 
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a typical with library items in an estimate
  And the estimator adds area breakdown in closeout breakdown factoring page
  When the estimator deletes area breakdown
  Then area workbreakdown values and the total labor hours in final pricing should be updated after deleting work breakdown

  Examples:
  | regionIndustry |
  | USPro          |


