Feature: ReplaceTradeServiceItem

To Replace a Trade Service item with a Custom item,Trade Service item and Item Library item and then verify in the Audit Trail

Scenario: Replace Count based Trade Service item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  When the estimator takes off a count based Trade service item
  And the estimator choose to replace the count based Trade service item with count based Custom item
  Then the count based Trade service item should replace with the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Trade Service item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  When the estimator takes off a count based Trade service item
  And the estimator choose to replace the count based Trade service item with length based Custom item
  Then the count based Trade service item should replace the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Trade Service item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  When the estimator takes off a length based Trade service item
  And the estimator choose to replace the length based Trade service item with count based Custom item
  Then the length based Trade service item should replace with the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Trade Service item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  When the estimator takes off a length based Trade service item
  And the estimator choose to replace the length based Trade service item with length based Custom item
  Then the length based Trade service item should replace with the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based trade service item
  And the estimator choose to replace the Trade service item with count based Trade Service item
  Then the count based Trade service item should replace with the count based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based trade service item
  And the estimator choose to replace the Trade service item with length based Trade Service item
  Then the count based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Trade Service item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based trade service item
  And the estimator choose to replace the Trade service item with count based Trade Service item
  Then the length based Trade service item should replace with the count based Trade service item in the Audit Trail

  Examples:
  | regionIndustry |
  | USElec         |

 Scenario: Replace Length based Trade Service item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based trade service item
  And the estimator choose to replace the Trade service item with length based Trade Service item
  Then the length based Trade service item should replace with the length based Trade service item in the Audit Trail 

  Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Trade Service item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator takes off a count based Trade service item
  And the estimator choose to replace the count based Trade service item with count based Item Library item
  Then the count based Trade service item should replace with the count based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Trade Service item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator takes off a count based Trade service item
  And the estimator choose to replace the count based Trade service item with length based Item Library item
  Then the count based Trade service item should replace with the length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Trade Service item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator takes off a length based Trade service item
  And the estimator choose to replace the length based Trade service item with count based Item Library item
  Then the length based Trade service item should replace with the count based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Trade Service item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  When the estimator takes off a length based Trade service item
  And the estimator choose to replace the length based Trade service item with length based Item Library item
  Then the length based Trade service item should replace with the length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |


