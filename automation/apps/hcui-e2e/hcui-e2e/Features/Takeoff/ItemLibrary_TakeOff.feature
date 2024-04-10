Feature: Item Takeoff
   
Scenario: Create an item in an item list and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a count item without drawing
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |


Scenario: Create an item in a folder and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in a folder
  And the estimator take off a count item without drawing
  Then the item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Create a Length Based item in an item list and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off an item without drawing
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |


Scenario: Create a Length Based item in a folder and take off

  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in a folder
  And the estimator take off an item without drawing
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

########################################################################################################################################### 

# Ignoring the below scenarios because the related feature is still in development

############################################################################################################################################

@ignore

Scenario: Create an item and then take off

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  When the estimator take off an item without drawing
  Then the Length Based item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@ignore

 Scenario: Create an item, edit and then take off

  Given the estimator for <regionIndustry> has logged in
  And the estimator creates and edit a length based item
  When the estimator take off a count item without drawing
  Then the updated item is displayed in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
