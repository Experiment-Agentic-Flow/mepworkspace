Feature: ReplaceMultipleInstanceItemLibrary

To Replace multiple instance of Item Library item with a Custom item,Trade Service item and ItemLibrary item and then verify in the Audit Trail

Scenario: Replace Multiple Instance Count based Item Library item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item in an item list
  And the estimator takeoff multiple count based item library items
  And the estimator creates and commits a count based Custom item
  When the estimator choose to replace multiple instance Item Library item with count based Custom item
  Then the multiple instance count based Item Library item should replace with the count based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Item Library item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item in an item list
  And the estimator takeoff multiple count based item library items
  And the estimator creates and commits a length based Custom item
  When the estimator choose to replace multiple instance Item Library item with length based Custom item
  Then the multiple instance count based Item Library item should replace with the length based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Item Library item with Count based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item in an item list
  And the estimator takeoff multiple length based item library items
  And the estimator creates and commits a count based Custom item
  When the estimator choose to replace multiple instance Item Library item with count based Custom item
  Then the multiple instance length based Item Library item should replace with the count based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Item Library item with Length based Custom item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item in an item list
  And the estimator takeoff multiple length based item library items
  And the estimator creates and commits a length based Custom item
  When the estimator choose to replace multiple instance Item Library item with length based Custom item
  Then the multiple instance length based Item Library item should replace with the length based Custom item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Item Library item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item in an item list
  And the estimator takeoff multiple count based item library items
  When the estimator choose to replace multiple instance Item Library items with count based Trade Service item
  Then the multiple instance count based Item Library item should replace with the count based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Item Library item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item in an item list
  And the estimator takeoff multiple count based item library items
  When the estimator choose to replace multiple instance Item Library items with length based Trade Service item
  Then the multiple instance count based Item Library item should replace with the length based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Item Library item with Count based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item in an item list
  And the estimator takeoff multiple length based item library items
  When the estimator choose to replace multiple instance Item Library items with count based Trade Service item
  Then the multiple instance length based Item Library item should replace with the count based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Item Library item with Length based Trade Service item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item in an item list
  And the estimator takeoff multiple length based item library items
  When the estimator choose to replace multiple instance Item Library items with length based Trade Service item
  Then the multiple instance length based Item Library item should replace with the length based Trade service item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Item Library item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple count based items
  And the estimator takeoff multiple count based item library items
  When the estimator choose to replace multiple instance Item Library items with count based Item Library item
  Then the multiple instance count based Item Library item should replace with the count based Item Library item in the Audit Trail 
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Count based Item Library item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a count based item and length based item
  And the estimator takeoff multiple count based item library items
  When the estimator choose to replace multiple instance Item Library items with length based Item Library item
  Then the multiple instance count based Item Library item should replace with the length based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Item Library item with Count based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates a length based item and count based item
  And the estimator takeoff multiple length based item library items
  When the estimator choose to replace multiple instance Item Library items with count based Item Library item
  Then the multiple instance length based Item Library item should replace with the count based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |

Scenario: Replace Multiple Instance Length based Item Library item with Length based Item Library item
  Given the estimator for <regionIndustry> has logged in
  And the estimator creates multiple length based items
  And the estimator takeoff multiple length based item library items
  When the estimator choose to replace multiple instance Item Library items with length based Item Library item
  Then multiple instance the length based Item Library item should replace with the length based Item Library item in the Audit Trail
 
Examples:
  | regionIndustry |
  | USElec         |
