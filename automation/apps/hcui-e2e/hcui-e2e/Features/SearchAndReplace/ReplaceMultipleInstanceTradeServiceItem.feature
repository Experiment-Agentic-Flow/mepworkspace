Feature: ReplaceMultipleInstanceTradeServiceItem

To Replace multiple instance of Trade Service item with a Custom item,Trade Service item and ItemLibrary item and then verify in the Audit Trail

Scenario: Replace Multiple Instance Count based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits multiple instance count based trade service item
  And the estimator choose to replace multiple instance Trade service item with count based Trade Service item
  Then the multiple instance count based Trade service item should replace with the count based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits multiple instance count based trade service item
  And the estimator choose to replace multiple instance Trade service item with length based Trade Service item
  Then the multiple instance count based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits multiple instance length based trade service item
  And the estimator choose to replace multiple instance Trade service item with count based Trade Service item
  Then the multiple instance length based Trade service item should replace with the count based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

 Scenario: Replace Multiple Instance Length based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits multiple instance length based trade service item
  And the estimator choose to replace multiple instance Trade service item with length based Trade Service item
  Then the multiple instance length based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |
