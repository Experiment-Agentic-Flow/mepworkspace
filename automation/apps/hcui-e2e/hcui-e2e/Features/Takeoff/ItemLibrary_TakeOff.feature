Feature: Item Takeoff
   
Scenario: Create a count based item and then take off

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  When the estimator take off a count item without drawing
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a length based item and then take off

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  When the estimator take off an item without drawing
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@p1 @willow
 Scenario: Create an item, edit and then take off

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates and edit a length based item
  When the estimator take off a count item without drawing
  Then the updated item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
