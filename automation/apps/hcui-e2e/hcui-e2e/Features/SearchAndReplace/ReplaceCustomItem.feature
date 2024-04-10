Feature: ReplaceCustomItem

To Replace a Custom item with a Custom item,ItemLibrary item and Trade Service item and then verify in the Audit Trail

Scenario: Replace Count based Custom item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two count based custom items
  When the estimator choose to replace the Custom item with another Custom item
  Then the count based Custom item should replace with the count based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator choose to replace the Custom item with another Custom item
  Then the count based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based custom item and count based custom item
  When the estimator choose to replace the Custom item with another Custom item
  Then the length based Custom item should replace with the count based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two length based custom items
  When the estimator choose to replace the Custom item with another Custom item
  Then the length based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  When the estimator choose to replace the Custom item with count based Trade Service item
  Then the count based custom item should replace with count based Trade Service item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a count based Custom item in Fullscreen Takeoff
  When the estimator choose to replace the Custom item with length based Trade Service item
  Then the count based custom item should replace with length based Trade Service item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  When the estimator choose to replace the Custom item with count based Trade Service item
  Then the length based custom item should replace with count based Trade Service item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator takeoff a length based Custom item in Fullscreen Takeoff
  When the estimator choose to replace the Custom item with length based Trade Service item
  Then the length based custom item should replace with length based Trade Service item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a count based Custom item
  When the estimator choose to replace the Custom item with count based Item Library item
  Then the count based custom item should be replaced with count based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
    And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a count based Custom item
  When the estimator choose to replace the Custom item with length based Item Library item
  Then the count based custom item should be replaced with length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a length based Custom item
  When the estimator choose to replace the Custom item with count based Item Library item
  Then the length based custom item should be replaced with count based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item
  And the estimator creates a project, estimate and clicks the takeoff without drawings button
  And the estimator creates and commits a length based Custom item
  When the estimator choose to replace the Custom item with length based Item Library item
  Then the length based custom item should be replaced with length based Item Library item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |







  
