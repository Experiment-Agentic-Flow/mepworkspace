Feature: ReplaceMultipleInstanceTradeServiceItem

To Replace multiple instance of Trade Service item with a Custom item,Trade Service item and ItemLibrary item and then verify in the Audit Trail

Scenario: Replace Multiple Instance Count based Trade Service item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance count based trade service item
  And the estimator creates and commits a count based Custom item
  When the estimator choose to replace multiple instance count based Trade service item with count based Custom item
  Then the multiple instance count based Trade service item should replace with the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Trade Service item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance count based trade service item
  And the estimator creates and commits a length based Custom item
  When the estimator choose to replace multiple instance count based Trade service item with length based Custom item
  Then the multiple instance count based Trade service item should replace the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Trade Service item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance length based trade service item
  And the estimator creates and commits a count based Custom item
  When the estimator choose to replace multiple instance length based Trade service item with count based Custom item
  Then the multiple instance length based Trade service item should replace with the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Trade Service item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance length based trade service item
  And the estimator creates and commits a length based Custom item
  When the estimator choose to replace multiple instance length based Trade service item with length based Custom item
  Then the multiple instance length based Trade service item should replace with the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance count based trade service item
  When the estimator choose to replace multiple instance Trade service item with count based Trade Service item
  Then the multiple instance count based Trade service item should replace with the count based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance count based trade service item
  When the estimator choose to replace multiple instance Trade service item with length based Trade Service item
  Then the multiple instance count based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace multiple instance Trade service item with count based Trade Service item
  Then the multiple instance length based Trade service item should replace with the count based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

 Scenario: Replace Multiple Instance Length based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace multiple instance Trade service item with length based Trade Service item
  Then the multiple instance length based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Trade Service item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item in an item list
  And the estimator takeoff multiple instance count based trade service item
  When the estimator choose to replace multiple instance count based Trade service item with count based Item Library item
  Then the multiple instance count based Trade service item should replace with the count based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Trade Service item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item in an item list
  And the estimator takeoff multiple instance count based trade service item
  When the estimator choose to replace multiple instance count based Trade service item with length based Item Library item
  Then the multiple instance count based Trade service item should replace with the length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Trade Service item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item in an item list
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace multiple instance length based Trade service item with count based Item Library item
  Then the multiple instance length based Trade service item should replace with the count based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Trade Service item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item in an item list
  And the estimator takeoff multiple instance length based trade service item
  When the estimator choose to replace multiple instance length based Trade service item with length based Item Library item
  Then the multiple instance length based Trade service item should replace with the length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

