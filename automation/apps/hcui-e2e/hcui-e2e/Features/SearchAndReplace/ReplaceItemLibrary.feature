Feature: ReplaceItemLibrary

To Replace a Item library item with Custom item,Trade service item and Item Library item and then verify in the Audit Trail

Scenario: Replace Count based Item Library item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a count item without drawing
  And the estimator creates and commits a count custom item
  And the estimator choose to replace the Item Library item with count based Custom item
  Then the count based Item Library item should replace with the count based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a count item without drawing
  And the estimator creates and commits a length custom item
  And the estimator choose to replace the Item Library item with length based Custom item
  Then the count based Item Library item should replace with the length based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off an item without drawing
  And the estimator creates and commits a count custom item
  And the estimator choose to replace the Item Library item with count based Custom item
  Then the length based Item Library item should replace with the count based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off an item without drawing
  And the estimator creates and commits a length custom item
  And the estimator choose to replace the Item Library item with length based Custom item
  Then the length based Item Library item should replace with the length based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a count item without drawing
  And the estimator choose to replace the Item Library item with count based Trade Service item
  Then Then the count based Item Library item should replace with the count based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a count based item in an item list
  And the estimator take off a count item without drawing
  And the estimator choose to replace the Item Library item with length based Trade Service item
  Then Then the count based Item Library item should replace with the length based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off an item without drawing
  And the estimator choose to replace the Item Library item with count based Trade Service item
  Then Then the length based Item Library item should replace with the count based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates a length based item in an item list
  And the estimator take off an item without drawing
  And the estimator choose to replace the Item Library item with length based Trade Service item
  Then Then the length based Item Library item should replace with the length based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple count based items
  When the estimator take off a count item without drawing
  And the estimator choose to replace the Item Library item with count based Item Library item
  Then the count based Item Library item should replace with the count based Item Library item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Item Library item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item and length based item
  When the estimator take off a count item without drawing
  And the estimator choose to replace the Item Library item with length based Item Library item
  Then the count based Item Library item should replace with the length based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item and count based item
  When the estimator take off a length based item without drawing
  And the estimator choose to replace the Item Library item with count based Item Library item
  Then the length based Item Library item should replace with the count based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Item Library item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple length based items
  When the estimator take off a length based item without drawing
  And the estimator choose to replace the Item Library item with length based Item Library item
  Then the length based Item Library item should replace with the length based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |


