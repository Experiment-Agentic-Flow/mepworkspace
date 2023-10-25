Feature: ReplaceItemNAMech

To Replace multiple instance of NA Mechanical Trade Service item with another Trade Service item and then verify in the Audit Trail
To Replace empty size Custom Item and Item Library item with Trade Service item of different size

Scenario: Replace Multiple Instance NA Mech Count based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance NA Mech count based trade service item
  When the estimator choose to replace multiple instance NA Mech Trade service item with count based Trade Service item
  Then the multiple instance NA Mech count based Trade service item should replace with the count based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USMech         |

Scenario: Replace Multiple Instance NA Mech Count based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance NA Mech count based trade service item
  When the estimator choose to replace multiple instance NA Mech Trade service item with length based Trade Service item
  Then the multiple instance NA Mech count based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USMech         |

Scenario: Replace Multiple Instance NA Mech Length based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance NA Mech length based trade service item
  When the estimator choose to replace multiple instance NA Mech Trade service item with count based Trade Service item
  Then the multiple instance NA Mech length based Trade service item should replace with the count based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USMech         |

 Scenario: Replace Multiple Instance NA Mech Length based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance NA Mech length based trade service item
  When the estimator choose to replace multiple instance NA Mech Trade service item with length based Trade Service item
  Then the multiple instance NA Mech length based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USMech         |

Scenario: Replace Trade Service item with same Trade Service item of different size
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance NA Mech length based trade service item
  When the estimator choose to replace multiple instance Trade service item with same Trade Service item of different size
  Then the multiple instance Trade service item should replace with the same Trade service item of different size in the Audit Trail 

  Examples:
  | regionIndustry |
  | USMech         |

Scenario: Replace empty size Custom item with Trade Service item of multiple size 
  Given the estimator for <regionIndustry> has logged in
  And the estimator has created a project and estimate without drawings
  And the estimator creates and commits a empty size Custom item
  And the estimator retakeoff empty size custom item at index 1
  When the estimator choose to replace empty size Custom item with Trade service item of multiple size
  Then the empty size Custom item should replace with the Trade service item of multiple size in the Audit Trail

Examples:
  | regionIndustry |
  | USMech         |

Scenario: Replace empty size Item Library item with Trade Service item of multiple size
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates an empty size item library item in an item list
  And the estimator takeoff multiple instance empty size item library item
  When the estimator choose to replace empty size Item Library item with Trade service item of multiple size
  Then the empty size Item Library item should replace with the Trade service item of multiple size in the Audit Trail

Examples:
  | regionIndustry |
  | USMech         |
