Feature: ReplaceItemNAMech

To Replace multiple instance of NA Mechanical Trade Service item with another Trade Service item and then verify in the Audit Trail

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
