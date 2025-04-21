Feature: Typicals_Graphical

Tests to verify typicals functionality in graphical estimate

Scenario: Create Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  When the estimator creates typical with length items and bends
  Then created typicals should be displayed in audit trail grid

Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Add item to existing typical
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  And the estimator creates custom items and typical in graphical takeoff
  When the estimator add items with bends to existing typical
  Then typical details should be updated in audit trail grid after adding items

Examples:
  | regionIndustry | 
  | USPro          |

Scenario: Edit Typicals
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a graphical estimate with items in multiple page drawings
  And the estimator creates typical with length items and bends
  When the estimator edits typical with length items and bends
  Then edited typical details should be displayed in audit trail grid

Examples:
  | regionIndustry | 
  | USPro          |
