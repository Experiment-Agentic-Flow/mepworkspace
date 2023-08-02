Feature: ReplaceCustomItem

To Replace a Custom item with a ItemLibrary item and Trade Service item and then verify in the Audit Trail

Scenario: Replace Count based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based Item Library item
  When the estimator creates and commits a count custom item
  And the estimator choose to replace the Custom item with count based Item Library item
  Then the count based Item Library item should be present in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based Item Library item
  When the estimator creates and commits a length custom item
  And the estimator choose to replace the Custom item with count based Item Library item
  Then the length based Item Library item should be present in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based Item Library item
  When the estimator creates and commits a length custom item
  And the estimator choose to replace the Custom item with length based Item Library item
  Then the length based Item Library item should be present in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based Item Library item
  When the estimator creates and commits a count custom item
  And the estimator choose to replace the Custom item with length based Item Library item
  Then the count based Item Library item should be present in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based custom item
  And the estimator choose to replace the Custom item with count based Trade Service item
  Then the count based Trade Service item should be present in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based custom item
  And the estimator choose to replace the Custom item with count based Trade Service item
  Then the length based Trade Service item should be present in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based custom item
  And the estimator choose to replace the Custom item with length based Trade Service item
  Then the length based Trade Service item should be present in the Audit Trail after replacement

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based custom item
  And the estimator choose to replace the Custom item with length based Trade Service item
  Then the count based Trade Service item should be present in the Audit Trail after replacement

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates two count based custom items
  When the estimator choose to replace the Custom item with another Custom item
  Then the count based Custom item should replace with the count based Custom item in the audit trail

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

Scenario: Replace Count based Custom item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based custom item and length based custom item
  When the estimator choose to replace the Custom item with another Custom item
  Then the count based Custom item should replace with the length based Custom item in the audit trail

Examples:
  | regionIndustry |
  | USElec         |
  
