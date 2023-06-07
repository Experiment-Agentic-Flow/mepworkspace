Feature: ReplaceItemLibrary

To Replace a Custom item with a ItemLibrary item and Trade Service item and then verify in the Audit Trail

Scenario: Replace Count based Item Library item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator take off a count item without drawing
  And the estimator creates and commits a count custom item
  And the estimator choose to replace the Item Library item with count based Custom item
  Then the Custom item that is count based should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator take off an item without drawing
  And the estimator creates and commits a count custom item
  And the estimator choose to replace the Item Library item with count based Custom item
  Then Custom item that is length based should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator take off an item without drawing
  And the estimator creates and commits a length custom item
  And the estimator choose to replace the Item Library item with length based Custom item
  Then the length based Custom item should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator take off a count item without drawing
  And the estimator creates and commits a length custom item
  And the estimator choose to replace the Item Library item with length based Custom item
  Then the count based Custom item should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

  ###############################
Scenario: Replace Count based Item Library item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator take off a count item without drawing
  And the estimator choose to replace the Item Library item with count based Trade Service item
  Then the Trade Service item that is count based should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator take off an item without drawing
  And the estimator choose to replace the Item Library item with count based Trade Service item
  Then the Trade Service item that is count based should be present in the Audit Trail after replacement
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a Length Based item in an item list
  And the estimator take off an item without drawing
  And the estimator choose to replace the Item Library item with length based Trade Service item
  Then the Trade Service item that is length based should be present in the Audit Trail after replacement
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates an item in an item list
  And the estimator take off a count item without drawing
  And the estimator choose to replace the Item Library item with length based Trade Service item
  Then after replacement the Trade Service item that is count based should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |
