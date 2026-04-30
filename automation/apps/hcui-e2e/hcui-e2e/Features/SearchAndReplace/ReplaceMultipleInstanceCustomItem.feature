Feature: ReplaceMultipleInstanceCustomItems

To Replace multiple instance of Custom item with a Custom item,Trade Service item and ItemLibrary item and then verify in the Audit Trail

Scenario: Replace Multiple Instance Count based Custom item with another Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two count based custom items
  And the estimator retakeoff count based custom item as count based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance count based Custom item should replace with the count based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Custom item with another Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  And the estimator retakeoff count based custom item as count based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance count based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Custom item with another Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based custom item and count based custom item
  And the estimator retakeoff length based custom item as length based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance length based Custom item should replace with the count based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Custom item with another Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two length based custom items
  And the estimator retakeoff length based custom item as length based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance length based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

@p1 @quantum
Scenario: Replace Multiple Instance Count based and Length based Custom item with another Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two count based custom items
  And the estimator retakeoff count based custom item as length based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance count based and length based Custom item should replace with the count based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based and Length based Custom item with another Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  And the estimator retakeoff count based custom item as length based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance count based and length based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based and Count based Custom item with another Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based custom item and count based custom item
  And the estimator retakeoff length based custom item as count based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance length based and count based Custom item should replace with the count based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based and Count based Custom item with another Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two length based custom items
  And the estimator retakeoff length based custom item as count based custom item
  When the estimator choose to replace the multiple instance Custom item with another Custom item
  Then the multiple instance length based and count based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  And the estimator retakeoff count based custom item at index 1 as count based custom item
  When the estimator choose to replace multiple instance Custom item with count based Trade Service item
  Then the multiple instance count based Custom item should replace with the count based Trade Service item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  And the estimator retakeoff count based custom item at index 1 as count based custom item
  When the estimator choose to replace multiple instance Custom item with length based Trade Service item
  Then the multiple instance count based Custom item should replace with the length based Trade Service item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  And the estimator retakeoff length based custom item at index 1 as length based custom item
  When the estimator choose to replace multiple instance Custom item with count based Trade Service item
  Then the multiple instance length based Custom item should replace with the count based Trade Service item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  And the estimator retakeoff length based custom item at index 1 as length based custom item
  When the estimator choose to replace multiple instance Custom item with length based Trade Service item
  Then the multiple instance length based Custom item should replace with the length based Trade Service item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a count based Custom item
  And the estimator retakeoff count based custom item at index 1 as count based custom item
  When the estimator choose to replace multiple instance Custom item with count based Item Library item
  Then the multiple instance count based custom item should be replaced with count based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a count based Custom item
  And the estimator retakeoff count based custom item at index 1 as count based custom item
  When the estimator choose to replace multiple instance Custom item with length based Item Library item
  Then the multiple instance count based custom item should be replaced with length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a length based Custom item
  And the estimator retakeoff length based custom item at index 1 as length based custom item
  When the estimator choose to replace multiple instance Custom item with count based Item Library item
  Then the multiple instance length based custom item should be replaced with count based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a length based Custom item
  And the estimator retakeoff length based custom item at index 1 as length based custom item
  When the estimator choose to replace multiple instance Custom item with length based Item Library item
  Then the multiple instance length based custom item should be replaced with length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |
