Feature: ReplaceCustomItem

To Replace a Custom item with a ItemLibrary item and Trade Service item and then verify in the Audit Trail

Scenario: Replace Count based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based Item Library item
  When the estimator creates and commits a count custom item
  And the estimator choose to replace the count based Custom item with count based Item Library item
  Then the count based Item Library item should replace the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based Item Library item
  When the estimator creates and commits a length custom item
  And the estimator choose to replace the length based Custom item with count based Item Library item
  Then the count based Item Library item should replace the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based Item Library item
  When the estimator creates and commits a length custom item
  And the estimator choose to replace the length based Custom item with length based Item Library item
  Then the length based Item Library item should replace the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based Item Library item
  When the estimator creates and commits a count custom item
  And the estimator choose to replace the count based Custom item with length based Item Library item
  Then the length based Item Library item should replace the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based custom item
  And the estimator choose to replace the count based Custom item with count based Trade Service item
  Then the count based Trade Service item should replace the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based custom item
  And the estimator choose to replace the length based Custom item with count based Trade Service item
  Then the count based Trade Service item should replace the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Length based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a length based custom item
  And the estimator choose to replace the length based Custom item with length based Trade Service item
  Then the length based Trade Service item should replace the length based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Count based Custom item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  When the estimator creates and commits a count based custom item
  And the estimator choose to replace the count based Custom item with length based Trade Service item
  Then the length based Trade Service item should replace the count based Custom item in the Audit Trail

Examples:
  | regionIndustry |
  | USElec         |
